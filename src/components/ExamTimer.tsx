import React from 'react';
import { Progress } from '@/components/ui/progress';
import { formatTime } from '@/lib/utils';
import { Clock, AlertTriangle } from 'lucide-react';

interface ExamTimerProps {
  timeRemaining: number;
  totalTime: number;
  className?: string;
}

export function ExamTimer({ timeRemaining, totalTime, className }: ExamTimerProps) {
  const progressValue = ((totalTime - timeRemaining) / totalTime) * 100;
  const isLowTime = timeRemaining <= 600; // Less than 10 minutes
  const isCriticalTime = timeRemaining <= 300; // Less than 5 minutes

  return (
    <div className={`flex items-center space-x-4 ${className}`}>
      <div className="flex items-center space-x-2">
        {isCriticalTime ? (
          <AlertTriangle className="h-5 w-5 text-red-500" />
        ) : (
          <Clock className="h-5 w-5 text-muted-foreground" />
        )}
        <span
          className={`font-mono font-medium ${
            isCriticalTime
              ? 'text-red-600'
              : isLowTime
              ? 'text-yellow-600'
              : 'text-foreground'
          }`}
        >
          {formatTime(timeRemaining)}
        </span>
      </div>
      
      <div className="flex-1 max-w-xs">
        <Progress
          value={progressValue}
          className={`h-2 ${
            isCriticalTime ? 'bg-red-100' : isLowTime ? 'bg-yellow-100' : ''
          }`}
        />
      </div>
      
      <span className="text-sm text-muted-foreground">
        เหลือเวลา
      </span>
    </div>
  );
}