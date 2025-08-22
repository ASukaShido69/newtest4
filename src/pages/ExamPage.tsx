import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QuestionDisplay } from '@/components/QuestionDisplay';
import { ExamTimer } from '@/components/ExamTimer';
import { ChevronLeft, ChevronRight, Flag, Send } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/utils';
import { Question, ExamState, UserAnswer } from '@/types';

const EXAM_DURATION = 3 * 60 * 60; // 3 hours in seconds
const TOTAL_QUESTIONS = 150;

export function ExamPage() {
  const [, setLocation] = useLocation();
  const [examState, setExamState] = useState<ExamState>({
    questions: [],
    currentQuestionIndex: 0,
    userAnswers: new Map(),
    timeRemaining: EXAM_DURATION,
    isStarted: false,
    isFinished: false,
  });

  // Fetch random questions for exam
  const { data: questions, isLoading } = useQuery({
    queryKey: ['exam-questions'],
    queryFn: () => api.questions.getAll({ limit: TOTAL_QUESTIONS, random: true }),
    enabled: !examState.isStarted,
  });

  // Submit exam results
  const submitExamMutation = useMutation({
    mutationFn: api.scores.submit,
    onSuccess: (result) => {
      localStorage.setItem('lastExamResult', JSON.stringify({
        ...result,
        questions: examState.questions,
        userAnswers: Array.from(examState.userAnswers.entries()),
      }));
      setLocation('/results');
    },
  });

  // Timer effect
  useEffect(() => {
    if (!examState.isStarted || examState.isFinished) return;

    const timer = setInterval(() => {
      setExamState(prev => {
        if (prev.timeRemaining <= 1) {
          handleSubmitExam();
          return { ...prev, timeRemaining: 0, isFinished: true };
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examState.isStarted, examState.isFinished]);

  // Start exam
  const handleStartExam = useCallback(() => {
    if (!questions || questions.length === 0) return;
    
    setExamState(prev => ({
      ...prev,
      questions,
      isStarted: true,
      startTime: new Date(),
    }));
  }, [questions]);

  // Handle answer selection
  const handleAnswerSelect = useCallback((answerIndex: number) => {
    setExamState(prev => {
      const newAnswers = new Map(prev.userAnswers);
      const currentQuestion = prev.questions[prev.currentQuestionIndex];
      newAnswers.set(currentQuestion.id, answerIndex);
      
      return {
        ...prev,
        userAnswers: newAnswers,
      };
    });
  }, []);

  // Navigate between questions
  const handlePreviousQuestion = useCallback(() => {
    setExamState(prev => ({
      ...prev,
      currentQuestionIndex: Math.max(0, prev.currentQuestionIndex - 1),
    }));
  }, []);

  const handleNextQuestion = useCallback(() => {
    setExamState(prev => ({
      ...prev,
      currentQuestionIndex: Math.min(prev.questions.length - 1, prev.currentQuestionIndex + 1),
    }));
  }, []);

  // Jump to specific question
  const handleQuestionJump = useCallback((index: number) => {
    setExamState(prev => ({
      ...prev,
      currentQuestionIndex: index,
    }));
  }, []);

  // Submit exam
  const handleSubmitExam = useCallback(() => {
    if (examState.isFinished) return;

    const timeSpent = EXAM_DURATION - examState.timeRemaining;
    const userAnswers: UserAnswer[] = [];
    let correctCount = 0;
    const categoryBreakdown: Record<string, { correct: number; total: number }> = {};

    // Calculate results
    examState.questions.forEach((question, index) => {
      const selectedAnswer = examState.userAnswers.get(question.id);
      const isCorrect = selectedAnswer === question.correctAnswer;
      
      if (isCorrect) correctCount++;

      // Update category breakdown
      if (!categoryBreakdown[question.category]) {
        categoryBreakdown[question.category] = { correct: 0, total: 0 };
      }
      categoryBreakdown[question.category].total++;
      if (isCorrect) {
        categoryBreakdown[question.category].correct++;
      }

      if (selectedAnswer !== undefined) {
        userAnswers.push({
          questionId: question.id,
          selectedAnswer,
          isCorrect,
          timeSpent: Math.floor(timeSpent / examState.questions.length), // Rough estimate
        });
      }
    });

    const score = Math.round((correctCount / examState.questions.length) * 100);

    const examResult = {
      totalQuestions: examState.questions.length,
      correctAnswers: correctCount,
      score,
      timeSpent,
      categoryBreakdown,
      userAnswers,
    };

    setExamState(prev => ({ ...prev, isFinished: true }));
    submitExamMutation.mutate(examResult);
  }, [examState, submitExamMutation]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>กำลังโหลดข้อสอบ...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Pre-exam state
  if (!examState.isStarted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">เตรียมพร้อมสำหรับการสอบ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">ข้อมูลการสอบ</h3>
                <div className="space-y-2 text-blue-800">
                  <p>📝 จำนวนข้อสอบ: {questions?.length || TOTAL_QUESTIONS} ข้อ</p>
                  <p>⏰ เวลาทำข้อสอบ: 3 ชั่วโมง</p>
                  <p>📊 คะแนนผ่าน: 60%</p>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg text-left">
                <h3 className="font-semibold text-yellow-900 mb-2">คำแนะนำ</h3>
                <ul className="space-y-1 text-yellow-800 text-sm">
                  <li>• อ่านคำถามให้ครบถ้วนก่อนตอบ</li>
                  <li>• สามารถย้อนกลับไปแก้ไขคำตอบได้</li>
                  <li>• ตรวจสอบคำตอบก่อนส่งผล</li>
                  <li>• หากหมดเวลา ระบบจะส่งผลอัตโนมัติ</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-center">
              <Button 
                onClick={handleStartExam}
                size="lg"
                className="w-full sm:w-auto"
                disabled={!questions || questions.length === 0}
              >
                <Flag className="mr-2 h-5 w-5" />
                เริ่มทำข้อสอบ
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = examState.questions[examState.currentQuestionIndex];
  const selectedAnswer = examState.userAnswers.get(currentQuestion?.id);
  const answeredCount = examState.userAnswers.size;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Exam Header */}
      <div className="bg-white border-b sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <ExamTimer
              timeRemaining={examState.timeRemaining}
              totalTime={EXAM_DURATION}
            />
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                ตอบแล้ว {answeredCount}/{examState.questions.length} ข้อ
              </span>
              <Button
                onClick={handleSubmitExam}
                variant="destructive"
                size="sm"
                disabled={submitExamMutation.isPending}
              >
                <Send className="mr-2 h-4 w-4" />
                ส่งผลสอบ
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigation */}
          <div className="lg:col-span-1">
            <Card className="sticky top-32">
              <CardHeader>
                <CardTitle className="text-lg">ข้อสอบ</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2 max-h-96 overflow-y-auto custom-scrollbar">
                  {examState.questions.map((question, index) => {
                    const isAnswered = examState.userAnswers.has(question.id);
                    const isCurrent = index === examState.currentQuestionIndex;
                    
                    return (
                      <button
                        key={question.id}
                        onClick={() => handleQuestionJump(index)}
                        className={`
                          w-10 h-10 rounded text-sm font-medium transition-colors
                          ${isCurrent
                            ? 'bg-primary text-white'
                            : isAnswered
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }
                        `}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Question Display */}
          <div className="lg:col-span-3">
            {currentQuestion && (
              <div className="space-y-6">
                <QuestionDisplay
                  question={currentQuestion}
                  questionNumber={examState.currentQuestionIndex + 1}
                  totalQuestions={examState.questions.length}
                  selectedAnswer={selectedAnswer}
                  onAnswerSelect={handleAnswerSelect}
                />

                {/* Navigation Buttons */}
                <div className="flex justify-between">
                  <Button
                    onClick={handlePreviousQuestion}
                    disabled={examState.currentQuestionIndex === 0}
                    variant="outline"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    ข้อก่อนหน้า
                  </Button>

                  <Button
                    onClick={handleNextQuestion}
                    disabled={examState.currentQuestionIndex === examState.questions.length - 1}
                  >
                    ข้อถัดไป
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}