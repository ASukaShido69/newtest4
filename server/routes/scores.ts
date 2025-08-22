import express from 'express';
import { z } from 'zod';
import { database } from '../db/index.js';

const router = express.Router();

// Validation schema
const scoreSchema = z.object({
  totalQuestions: z.number().min(1),
  correctAnswers: z.number().min(0),
  score: z.number().min(0).max(100),
  timeSpent: z.number().min(0).optional(),
  categoryBreakdown: z.record(z.string(), z.object({
    correct: z.number().min(0),
    total: z.number().min(1),
  })).optional(),
  userAnswers: z.array(z.object({
    questionId: z.number(),
    selectedAnswer: z.number().min(0).max(3),
    isCorrect: z.boolean(),
    timeSpent: z.number().min(0),
  })).optional(),
});

// POST /api/scores - Submit exam results
router.post('/', async (req, res) => {
  try {
    const validatedData = scoreSchema.parse(req.body);
    const newScore = await database.scores.create(validatedData);
    res.status(201).json(newScore);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid score data', details: error.errors });
    }
    console.error('Error saving score:', error);
    res.status(500).json({ error: 'Failed to save score' });
  }
});

// GET /api/scores - Get recent scores
router.get('/', async (req, res) => {
  try {
    const { limit } = req.query;
    const numLimit = limit && typeof limit === 'string' ? parseInt(limit, 10) : 10;
    
    const scores = await database.scores.findMany(numLimit);
    res.json(scores);
  } catch (error) {
    console.error('Error fetching scores:', error);
    res.status(500).json({ error: 'Failed to fetch scores' });
  }
});

// GET /api/scores/stats - Get score statistics
router.get('/stats', async (req, res) => {
  try {
    const scores = await database.scores.findMany();
    
    if (scores.length === 0) {
      return res.json({
        totalExams: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        passRate: 0,
        averageTime: 0,
      });
    }
    
    const totalExams = scores.length;
    const averageScore = scores.reduce((sum, s) => sum + s.score, 0) / totalExams;
    const highestScore = Math.max(...scores.map(s => s.score));
    const lowestScore = Math.min(...scores.map(s => s.score));
    const passRate = (scores.filter(s => s.score >= 60).length / totalExams) * 100;
    const averageTime = scores
      .filter(s => s.timeSpent)
      .reduce((sum, s) => sum + (s.timeSpent || 0), 0) / scores.filter(s => s.timeSpent).length;
    
    res.json({
      totalExams,
      averageScore: Math.round(averageScore * 100) / 100,
      highestScore,
      lowestScore,
      passRate: Math.round(passRate * 100) / 100,
      averageTime: Math.round(averageTime / 60), // Convert to minutes
    });
  } catch (error) {
    console.error('Error fetching score stats:', error);
    res.status(500).json({ error: 'Failed to fetch score statistics' });
  }
});

export { router as scoreRoutes };