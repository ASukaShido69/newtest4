import { pgTable, serial, text, jsonb, timestamp, integer, boolean } from 'drizzle-orm/pg-core';

export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  questionText: text('question_text').notNull(),
  questionImage: text('question_image'), // Base64 encoded image
  options: jsonb('options').notNull().$type<string[]>(),
  optionImages: jsonb('option_images').$type<(string | null)[]>(), // Array of Base64 images for options
  correctAnswer: integer('correct_answer').notNull(), // Index of correct answer (0-3)
  category: text('category').notNull().default('ทั่วไป'),
  difficulty: text('difficulty').notNull().default('medium'),
  explanation: text('explanation'),
  tags: jsonb('tags').$type<string[]>().default([]),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const scores = pgTable('scores', {
  id: serial('id').primaryKey(),
  totalQuestions: integer('total_questions').notNull(),
  correctAnswers: integer('correct_answers').notNull(),
  score: integer('score').notNull(), // Percentage score
  timeSpent: integer('time_spent'), // Time in seconds
  categoryBreakdown: jsonb('category_breakdown').$type<Record<string, { correct: number; total: number }>>(),
  examDate: timestamp('exam_date').defaultNow(),
  userAnswers: jsonb('user_answers').$type<Array<{
    questionId: number;
    selectedAnswer: number;
    isCorrect: boolean;
    timeSpent: number;
  }>>(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;
export type Score = typeof scores.$inferSelect;
export type NewScore = typeof scores.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;