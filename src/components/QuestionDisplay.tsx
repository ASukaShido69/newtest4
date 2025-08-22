import React from 'react';
import { Question } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface QuestionDisplayProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer?: number;
  showCorrectAnswer?: boolean;
  onAnswerSelect?: (answerIndex: number) => void;
  showExplanation?: boolean;
  className?: string;
}

export function QuestionDisplay({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  showCorrectAnswer = false,
  onAnswerSelect,
  showExplanation = false,
  className,
}: QuestionDisplayProps) {
  const getOptionClassName = (optionIndex: number) => {
    const baseClasses = "question-option thai-text";
    
    if (showCorrectAnswer) {
      if (optionIndex === question.correctAnswer) {
        return cn(baseClasses, "correct");
      }
      if (selectedAnswer === optionIndex && optionIndex !== question.correctAnswer) {
        return cn(baseClasses, "incorrect");
      }
    } else if (selectedAnswer === optionIndex) {
      return cn(baseClasses, "selected");
    }
    
    return baseClasses;
  };

  return (
    <Card className={cn("w-full max-w-4xl mx-auto", className)}>
      <CardContent className="p-6">
        {/* Question Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">
              ข้อ {questionNumber}/{totalQuestions}
            </span>
            <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded">
              {question.category}
            </span>
          </div>
          
          {/* Question Text */}
          <div className="mb-4">
            <h2 className="text-lg font-medium thai-text leading-relaxed">
              {question.questionText}
            </h2>
            
            {/* Question Image */}
            {question.questionImage && (
              <div className="mt-4">
                <img
                  src={question.questionImage}
                  alt="ภาพประกอบคำถาม"
                  className="max-w-full h-auto rounded-lg border"
                  loading="lazy"
                />
              </div>
            )}
          </div>
        </div>

        {/* Answer Options */}
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              className={getOptionClassName(index)}
              onClick={() => onAnswerSelect?.(index)}
              disabled={showCorrectAnswer}
            >
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium">
                  {String.fromCharCode(65 + index)}
                </span>
                
                <div className="flex-1">
                  <div className="text-left">
                    {option}
                  </div>
                  
                  {/* Option Image */}
                  {question.optionImages?.[index] && (
                    <div className="mt-2">
                      <img
                        src={question.optionImages[index]!}
                        alt={`ตัวเลือก ${String.fromCharCode(65 + index)}`}
                        className="max-w-xs h-auto rounded border"
                        loading="lazy"
                      />
                    </div>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Explanation */}
        {showExplanation && question.explanation && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
            <h3 className="font-medium text-blue-900 mb-2">คำอธิบาย</h3>
            <p className="text-blue-800 thai-text">{question.explanation}</p>
          </div>
        )}

        {/* Tags */}
        {question.tags && question.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {question.tags.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}