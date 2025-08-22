import React, { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QuestionDisplay } from '@/components/QuestionDisplay';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Clock, Target, RotateCcw, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, formatDuration, getScoreColor, getScoreLabel } from '@/lib/utils';
import { Score, Question, ExamResult } from '@/types';

export function ResultsPage() {
  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Get recent scores
  const { data: scores = [] } = useQuery({
    queryKey: ['scores'],
    queryFn: () => api.scores.getAll(10),
  });

  // Get score statistics
  const { data: scoreStats } = useQuery({
    queryKey: ['score-stats'],
    queryFn: api.scores.getStats,
  });

  // Load last exam result from localStorage
  React.useEffect(() => {
    const lastResult = localStorage.getItem('lastExamResult');
    if (lastResult && !selectedResult) {
      try {
        const parsed = JSON.parse(lastResult);
        const userAnswersMap = new Map(parsed.userAnswers || []);
        setSelectedResult({
          ...parsed,
          userAnswers: userAnswersMap,
        });
      } catch (error) {
        console.error('Failed to parse last exam result:', error);
      }
    }
  }, [selectedResult]);

  const handleViewResult = (score: Score) => {
    // Create a mock result for viewing historical scores
    // In a real implementation, you'd store the full exam data
    setSelectedResult({
      score,
      questions: [], // Would need to be stored/retrieved
      userAnswers: new Map(),
      categoryBreakdown: score.categoryBreakdown || {},
    });
  };

  const handleBackToResults = () => {
    setSelectedResult(null);
    setCurrentQuestionIndex(0);
  };

  // Result Detail View
  if (selectedResult && selectedResult.questions.length > 0) {
    const currentQuestion = selectedResult.questions[currentQuestionIndex];
    const userAnswer = selectedResult.userAnswers.get(currentQuestion?.id);

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto p-4">
          <div className="mb-6">
            <Button onClick={handleBackToResults} variant="outline">
              <ChevronLeft className="mr-2 h-4 w-4" />
              กลับไปดูผลสอบ
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Question Navigation */}
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle className="text-lg">เฉลยข้อสอบ</CardTitle>
                  <CardDescription>
                    ข้อที่ {currentQuestionIndex + 1} จาก {selectedResult.questions.length}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 gap-2 max-h-96 overflow-y-auto custom-scrollbar">
                    {selectedResult.questions.map((question, index) => {
                      const userAnswer = selectedResult.userAnswers.get(question.id);
                      const isCorrect = userAnswer === question.correctAnswer;
                      const isCurrent = index === currentQuestionIndex;
                      
                      return (
                        <button
                          key={question.id}
                          onClick={() => setCurrentQuestionIndex(index)}
                          className={`
                            w-10 h-10 rounded text-sm font-medium transition-colors
                            ${isCurrent
                              ? 'bg-primary text-white'
                              : isCorrect
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : userAnswer !== undefined
                              ? 'bg-red-100 text-red-800 hover:bg-red-200'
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

            {/* Question Detail */}
            <div className="lg:col-span-3">
              {currentQuestion && (
                <div className="space-y-6">
                  <QuestionDisplay
                    question={currentQuestion}
                    questionNumber={currentQuestionIndex + 1}
                    totalQuestions={selectedResult.questions.length}
                    selectedAnswer={userAnswer}
                    showCorrectAnswer={true}
                    showExplanation={true}
                  />

                  {/* Navigation */}
                  <div className="flex justify-between">
                    <Button
                      onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                      disabled={currentQuestionIndex === 0}
                      variant="outline"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      ข้อก่อนหน้า
                    </Button>

                    <Button
                      onClick={() => setCurrentQuestionIndex(Math.min(selectedResult.questions.length - 1, currentQuestionIndex + 1))}
                      disabled={currentQuestionIndex === selectedResult.questions.length - 1}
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ผลการสอบ</h1>
          <p className="text-gray-600">ดูผลสอบและสถิติการทำข้อสอบของคุณ</p>
        </div>

        <Tabs defaultValue="latest" className="space-y-6">
          <TabsList>
            <TabsTrigger value="latest">ผลล่าสุด</TabsTrigger>
            <TabsTrigger value="history">ประวัติการสอบ</TabsTrigger>
            <TabsTrigger value="stats">สถิติ</TabsTrigger>
          </TabsList>

          {/* Latest Result */}
          <TabsContent value="latest" className="space-y-6">
            {selectedResult ? (
              <div className="space-y-6">
                {/* Score Overview */}
                <Card>
                  <CardHeader className="text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                      <Trophy className={`h-10 w-10 ${getScoreColor(selectedResult.score.score)}`} />
                    </div>
                    <CardTitle className="text-3xl font-bold">
                      <span className={getScoreColor(selectedResult.score.score)}>
                        {selectedResult.score.score}%
                      </span>
                    </CardTitle>
                    <CardDescription className="text-lg">
                      {getScoreLabel(selectedResult.score.score)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-green-600">
                          {selectedResult.score.correctAnswers}
                        </div>
                        <div className="text-sm text-gray-600">ตอบถูก</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-red-600">
                          {selectedResult.score.totalQuestions - selectedResult.score.correctAnswers}
                        </div>
                        <div className="text-sm text-gray-600">ตอบผิด</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-blue-600">
                          {selectedResult.score.timeSpent ? formatDuration(selectedResult.score.timeSpent) : '-'}
                        </div>
                        <div className="text-sm text-gray-600">เวลาที่ใช้</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Category Breakdown */}
                {selectedResult.categoryBreakdown && Object.keys(selectedResult.categoryBreakdown).length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>ผลตามหมวดหมู่</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {Object.entries(selectedResult.categoryBreakdown).map(([category, data]) => {
                          const percentage = Math.round((data.correct / data.total) * 100);
                          return (
                            <div key={category}>
                              <div className="flex justify-between mb-2">
                                <span className="font-medium">{category}</span>
                                <span className="text-sm text-gray-600">
                                  {data.correct}/{data.total} ({percentage}%)
                                </span>
                              </div>
                              <Progress value={percentage} className="h-2" />
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  {selectedResult.questions.length > 0 && (
                    <Button onClick={() => setCurrentQuestionIndex(0)} className="w-full sm:w-auto">
                      <BookOpen className="mr-2 h-4 w-4" />
                      ดูเฉลย
                    </Button>
                  )}
                  <Link href="/exam">
                    <Button variant="outline" className="w-full sm:w-auto">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      สอบใหม่
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    ยังไม่มีผลการสอบ
                  </h3>
                  <p className="text-gray-600 mb-6">
                    เริ่มทำข้อสอบเพื่อดูผลลัพธ์
                  </p>
                  <Link href="/exam">
                    <Button>
                      <BookOpen className="mr-2 h-4 w-4" />
                      เริ่มทำข้อสอบ
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* History */}
          <TabsContent value="history" className="space-y-6">
            {scores.length > 0 ? (
              <div className="space-y-4">
                {scores.map((score) => (
                  <Card key={score.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`text-2xl font-bold ${getScoreColor(score.score)}`}>
                            {score.score}%
                          </div>
                          <div>
                            <div className="font-medium">
                              {getScoreLabel(score.score)}
                            </div>
                            <div className="text-sm text-gray-600">
                              {score.correctAnswers}/{score.totalQuestions} ข้อ
                              {score.timeSpent && ` • ${formatDuration(score.timeSpent)}`}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-600">
                            {score.examDate ? new Date(score.examDate).toLocaleDateString('th-TH') : ''}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewResult(score)}
                            className="mt-2"
                          >
                            ดูรายละเอียด
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    ยังไม่มีประวัติการสอบ
                  </h3>
                  <p className="text-gray-600">
                    ผลการสอบจะแสดงที่นี่หลังจากทำข้อสอบเสร็จ
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Statistics */}
          <TabsContent value="stats" className="space-y-6">
            {scoreStats ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl text-blue-600">
                      {scoreStats.totalExams}
                    </CardTitle>
                    <CardDescription>จำนวนการสอบทั้งหมด</CardDescription>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl text-green-600">
                      {Math.round(scoreStats.averageScore)}%
                    </CardTitle>
                    <CardDescription>คะแนนเฉลี่ย</CardDescription>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl text-yellow-600">
                      {scoreStats.highestScore}%
                    </CardTitle>
                    <CardDescription>คะแนนสูงสุด</CardDescription>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl text-red-600">
                      {scoreStats.lowestScore}%
                    </CardTitle>
                    <CardDescription>คะแนนต่ำสุด</CardDescription>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl text-purple-600">
                      {Math.round(scoreStats.passRate)}%
                    </CardTitle>
                    <CardDescription>อัตราการผ่าน</CardDescription>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl text-indigo-600">
                      {scoreStats.averageTime} นาที
                    </CardTitle>
                    <CardDescription>เวลาเฉลี่ยต่อการสอบ</CardDescription>
                  </CardHeader>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    ไม่มีข้อมูลสถิติ
                  </h3>
                  <p className="text-gray-600">
                    ทำข้อสอบอย่างน้อย 1 ครั้งเพื่อดูสถิติ
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}