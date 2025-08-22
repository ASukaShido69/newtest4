import express from 'express';
import { z } from 'zod';
import { database } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Validation schemas
const questionSchema = z.object({
  questionText: z.string().min(1),
  questionImage: z.string().nullable().optional(),
  options: z.array(z.string()).length(4),
  optionImages: z.array(z.string().nullable()).length(4).optional(),
  correctAnswer: z.number().min(0).max(3),
  category: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  explanation: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

const bulkQuestionsSchema = z.array(questionSchema);

// GET /api/questions - Get all questions or random subset for exam
router.get('/', async (req, res) => {
  try {
    const { limit, random, category } = req.query;
    
    let questions = await database.questions.findMany();
    
    // Filter by category if specified
    if (category && typeof category === 'string') {
      questions = questions.filter(q => q.category === category);
    }
    
    // Randomize if requested
    if (random === 'true') {
      questions = questions.sort(() => Math.random() - 0.5);
    }
    
    // Apply limit
    if (limit && typeof limit === 'string') {
      const numLimit = parseInt(limit, 10);
      if (!isNaN(numLimit)) {
        questions = questions.slice(0, numLimit);
      }
    }
    
    res.json(questions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// GET /api/questions/:id - Get specific question
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid question ID' });
    }
    
    const question = await database.questions.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    
    res.json(question);
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({ error: 'Failed to fetch question' });
  }
});

// POST /api/questions - Create new question (Admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const validatedData = questionSchema.parse(req.body);
    const newQuestion = await database.questions.create(validatedData);
    res.status(201).json(newQuestion);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid question data', details: error.errors });
    }
    console.error('Error creating question:', error);
    res.status(500).json({ error: 'Failed to create question' });
  }
});

// POST /api/questions/bulk - Create multiple questions (Admin only)
router.post('/bulk', authMiddleware, async (req, res) => {
  try {
    const validatedData = bulkQuestionsSchema.parse(req.body);
    const newQuestions = await database.questions.createMany(validatedData);
    res.status(201).json({ 
      message: `Successfully created ${newQuestions.length} questions`,
      questions: newQuestions 
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid questions data', details: error.errors });
    }
    console.error('Error creating questions:', error);
    res.status(500).json({ error: 'Failed to create questions' });
  }
});

// PUT /api/questions/:id - Update question (Admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid question ID' });
    }
    
    const validatedData = questionSchema.partial().parse(req.body);
    const updatedQuestion = await database.questions.update(id, validatedData);
    
    if (!updatedQuestion) {
      return res.status(404).json({ error: 'Question not found' });
    }
    
    res.json(updatedQuestion);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid question data', details: error.errors });
    }
    console.error('Error updating question:', error);
    res.status(500).json({ error: 'Failed to update question' });
  }
});

// DELETE /api/questions/:id - Delete question (Admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid question ID' });
    }
    
    const success = await database.questions.delete(id);
    if (!success) {
      return res.status(404).json({ error: 'Question not found' });
    }
    
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

// GET /api/questions/stats/overview - Get questions statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const questions = await database.questions.findMany();
    
    const stats = {
      total: questions.length,
      byCategory: questions.reduce((acc, q) => {
        acc[q.category] = (acc[q.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      byDifficulty: questions.reduce((acc, q) => {
        acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching question stats:', error);
    res.status(500).json({ error: 'Failed to fetch question statistics' });
  }
});

export { router as questionRoutes };