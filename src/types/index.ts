export interface Question {
  id: number;
  questionText: string;
  questionImage?: string | null;
  options: string[];
  optionImages?: (string | null)[];
  correctAnswer: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation?: string;
  tags?: string[];
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NewQuestion {
  questionText: string;
  questionImage?: string | null;
  options: string[];
  optionImages?: (string | null)[];
  correctAnswer: number;
  category: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  explanation?: string;
  tags?: string[];
}

export interface UserAnswer {
  questionId: number;
  selectedAnswer: number;
  isCorrect: boolean;
  timeSpent: number;
}

export interface Score {
  id: number;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  timeSpent?: number;
  categoryBreakdown?: Record<string, { correct: number; total: number }>;
  examDate?: Date;
  userAnswers?: UserAnswer[];
}

export interface NewScore {
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  timeSpent?: number;
  categoryBreakdown?: Record<string, { correct: number; total: number }>;
  userAnswers?: UserAnswer[];
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  isActive?: boolean;
  createdAt?: Date;
}

export interface NewCategory {
  name: string;
  description?: string;
}

export interface ExamState {
  questions: Question[];
  currentQuestionIndex: number;
  userAnswers: Map<number, number>;
  timeRemaining: number;
  isStarted: boolean;
  isFinished: boolean;
  startTime?: Date;
}

export interface ExamResult {
  score: Score;
  questions: Question[];
  userAnswers: Map<number, number>;
  categoryBreakdown: Record<string, { correct: number; total: number }>;
}

export interface AdminUser {
  username: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user?: AdminUser;
}

export interface QuestionStats {
  total: number;
  byCategory: Record<string, number>;
  byDifficulty: Record<string, number>;
}

export interface ScoreStats {
  totalExams: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
  averageTime: number;
}

export interface AdminDashboard {
  totalQuestions: number;
  totalCategories: number;
  totalExams: number;
  questionsByCategory: Record<string, number>;
  recentScores: Score[];
  averageScore: number;
}