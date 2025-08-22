import express from 'express';
import { z } from 'zod';
import { database } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Validation schema
const categorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

// GET /api/categories - Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await database.categories.findMany();
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// POST /api/categories - Create new category (Admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const validatedData = categorySchema.parse(req.body);
    const newCategory = await database.categories.create(validatedData);
    res.status(201).json(newCategory);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid category data', details: error.errors });
    }
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

export { router as categoryRoutes };