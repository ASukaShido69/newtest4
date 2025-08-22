import express from 'express';
import multer from 'multer';
import { z } from 'zod';
import { database } from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

// Login schema
const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

// POST /api/admin/login - Admin authentication
router.post('/login', async (req, res) => {
  try {
    const { username, password } = loginSchema.parse(req.body);
    
    // Check credentials (in production, use proper password hashing)
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'leo2568';
    
    if (username === adminUsername && password === adminPassword) {
      req.session.isAuthenticated = true;
      req.session.userId = username;
      res.json({ 
        success: true, 
        message: 'Login successful',
        user: { username } 
      });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid login data', details: error.errors });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/admin/logout - Admin logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ success: true, message: 'Logout successful' });
  });
});

// GET /api/admin/status - Check authentication status
router.get('/status', (req, res) => {
  res.json({ 
    isAuthenticated: !!req.session.isAuthenticated,
    user: req.session.isAuthenticated ? { username: req.session.userId } : null
  });
});

// POST /api/admin/import-csv - Import questions from CSV
router.post('/import-csv', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const csvData = req.file.buffer.toString('utf-8');
    const lines = csvData.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      return res.status(400).json({ error: 'CSV file must contain header and at least one data row' });
    }
    
    // Parse CSV (simple implementation, assumes comma-separated values)
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const questions = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      
      if (values.length < 7) continue; // Skip incomplete rows
      
      const question = {
        questionText: values[0] || '',
        options: [
          values[1] || '',
          values[2] || '',
          values[3] || '',
          values[4] || '',
        ],
        correctAnswer: parseInt(values[5], 10) || 0,
        category: values[6] || 'ทั่วไป',
        difficulty: (values[7] as 'easy' | 'medium' | 'hard') || 'medium',
        explanation: values[8] || '',
        tags: values[9] ? values[9].split(';').map(t => t.trim()) : [],
      };
      
      // Validate question data
      if (question.questionText && question.options.every(o => o.length > 0)) {
        questions.push(question);
      }
    }
    
    if (questions.length === 0) {
      return res.status(400).json({ error: 'No valid questions found in CSV file' });
    }
    
    // Save questions to database
    const createdQuestions = await database.questions.createMany(questions);
    
    res.json({
      success: true,
      message: `Successfully imported ${createdQuestions.length} questions`,
      imported: createdQuestions.length,
      questions: createdQuestions,
    });
    
  } catch (error) {
    console.error('CSV import error:', error);
    res.status(500).json({ error: 'Failed to import CSV file' });
  }
});

// GET /api/admin/export-csv - Export questions to CSV
router.get('/export-csv', authMiddleware, async (req, res) => {
  try {
    const questions = await database.questions.findMany();
    
    // Create CSV content
    const headers = [
      'Question',
      'Option A',
      'Option B', 
      'Option C',
      'Option D',
      'Correct Answer (0-3)',
      'Category',
      'Difficulty',
      'Explanation',
      'Tags (semicolon separated)'
    ];
    
    const csvRows = [headers.join(',')];
    
    questions.forEach(q => {
      const row = [
        `"${q.questionText.replace(/"/g, '""')}"`,
        `"${q.options[0]?.replace(/"/g, '""') || ''}"`,
        `"${q.options[1]?.replace(/"/g, '""') || ''}"`,
        `"${q.options[2]?.replace(/"/g, '""') || ''}"`,
        `"${q.options[3]?.replace(/"/g, '""') || ''}"`,
        q.correctAnswer.toString(),
        `"${q.category}"`,
        `"${q.difficulty}"`,
        `"${(q.explanation || '').replace(/"/g, '""')}"`,
        `"${(q.tags || []).join(';')}"`,
      ];
      csvRows.push(row.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leo-exam-questions.csv"');
    res.send(csvContent);
    
  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({ error: 'Failed to export questions' });
  }
});

// GET /api/admin/dashboard - Admin dashboard statistics
router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    const questions = await database.questions.findMany();
    const scores = await database.scores.findMany();
    const categories = await database.categories.findMany();
    
    const stats = {
      totalQuestions: questions.length,
      totalCategories: categories.length,
      totalExams: scores.length,
      questionsByCategory: questions.reduce((acc, q) => {
        acc[q.category] = (acc[q.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      recentScores: scores.slice(0, 5),
      averageScore: scores.length > 0 
        ? scores.reduce((sum, s) => sum + s.score, 0) / scores.length 
        : 0,
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

export { router as adminRoutes };