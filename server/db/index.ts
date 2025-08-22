import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema.js';

// Fallback in-memory data for development
let inMemoryQuestions: schema.Question[] = [
  {
    id: 1,
    questionText: 'ข้อใดคือหน้าที่หลักของตำรวจตามกฎหมาย?',
    questionImage: null,
    options: [
      'รักษาความสงบเรียบร้อย',
      'จัดเก็บภาษี',
      'ตัดสินคดีความ',
      'ออกกฎหมาย'
    ],
    optionImages: [null, null, null, null],
    correctAnswer: 0,
    category: 'กฎหมายตำรวจ',
    difficulty: 'easy',
    explanation: 'หน้าที่หลักของตำรวจคือการรักษาความสงบเรียบร้อยและความปลอดภัยของประชาชน',
    tags: ['กฎหมาย', 'หน้าที่'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    questionText: 'การจับกุมบุคคลต้องมีหมายจับหรือไม่?',
    questionImage: null,
    options: [
      'ต้องมีทุกกรณี',
      'ไม่ต้องมีหากเป็นความผิดมีโทษจำคุก',
      'ไม่ต้องมีเลย',
      'ต้องมีเฉพาะคดีร้ายแรง'
    ],
    optionImages: [null, null, null, null],
    correctAnswer: 1,
    category: 'กฎหมายวิธีพิจารณาความอาญา',
    difficulty: 'medium',
    explanation: 'ตาม ป.วิ.อาญา มาตรา 83 การจับกุมไม่ต้องมีหมายจับหากเป็นความผิดมีโทษจำคุก',
    tags: ['การจับกุม', 'หมายจับ'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

let inMemoryScores: schema.Score[] = [];
let inMemoryCategories: schema.Category[] = [
  {
    id: 1,
    name: 'กฎหมายตำรวจ',
    description: 'กฎหมายที่เกี่ยวข้องกับการปฏิบัติหน้าที่ของตำรวจ',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 2,
    name: 'กฎหมายวิธีพิจารณาความอาญา',
    description: 'กฎหมายที่เกี่ยวข้องกับขั้นตอนการดำเนินคดีอาญา',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 3,
    name: 'งานสารบรรณ',
    description: 'การจัดการเอกสารและการบริหารงานสำนักงาน',
    isActive: true,
    createdAt: new Date(),
  }
];

// Initialize database connection
let db: ReturnType<typeof drizzle> | null = null;

if (process.env.DATABASE_URL) {
  try {
    const sql = neon(process.env.DATABASE_URL);
    db = drizzle(sql, { schema });
    console.log('✅ Connected to PostgreSQL database');
  } catch (error) {
    console.warn('⚠️ Failed to connect to PostgreSQL, using in-memory storage:', error);
  }
} else {
  console.log('📝 Using in-memory storage (no DATABASE_URL provided)');
}

// Database interface for consistent API
export const database = {
  questions: {
    findMany: async (limit?: number) => {
      if (db) {
        const result = await db.query.questions.findMany({
          where: schema.questions.isActive,
          limit,
        });
        return result;
      }
      return limit ? inMemoryQuestions.slice(0, limit) : inMemoryQuestions;
    },
    
    findById: async (id: number) => {
      if (db) {
        return await db.query.questions.findFirst({
          where: (questions, { eq }) => eq(questions.id, id),
        });
      }
      return inMemoryQuestions.find(q => q.id === id);
    },
    
    create: async (data: schema.NewQuestion) => {
      if (db) {
        const [result] = await db.insert(schema.questions).values(data).returning();
        return result;
      }
      const newQuestion = {
        ...data,
        id: Math.max(...inMemoryQuestions.map(q => q.id), 0) + 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      } as schema.Question;
      inMemoryQuestions.push(newQuestion);
      return newQuestion;
    },
    
    createMany: async (data: schema.NewQuestion[]) => {
      if (db) {
        return await db.insert(schema.questions).values(data).returning();
      }
      const newQuestions = data.map((q, index) => ({
        ...q,
        id: Math.max(...inMemoryQuestions.map(q => q.id), 0) + index + 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      })) as schema.Question[];
      inMemoryQuestions.push(...newQuestions);
      return newQuestions;
    },
    
    update: async (id: number, data: Partial<schema.NewQuestion>) => {
      if (db) {
        const [result] = await db
          .update(schema.questions)
          .set({ ...data, updatedAt: new Date() })
          .where((questions, { eq }) => eq(questions.id, id))
          .returning();
        return result;
      }
      const index = inMemoryQuestions.findIndex(q => q.id === id);
      if (index !== -1) {
        inMemoryQuestions[index] = { ...inMemoryQuestions[index], ...data, updatedAt: new Date() };
        return inMemoryQuestions[index];
      }
      return null;
    },
    
    delete: async (id: number) => {
      if (db) {
        await db.delete(schema.questions).where((questions, { eq }) => eq(questions.id, id));
        return true;
      }
      const index = inMemoryQuestions.findIndex(q => q.id === id);
      if (index !== -1) {
        inMemoryQuestions.splice(index, 1);
        return true;
      }
      return false;
    },
  },
  
  scores: {
    findMany: async (limit?: number) => {
      if (db) {
        return await db.query.scores.findMany({
          orderBy: (scores, { desc }) => [desc(scores.examDate)],
          limit,
        });
      }
      return limit ? inMemoryScores.slice(0, limit) : inMemoryScores;
    },
    
    create: async (data: schema.NewScore) => {
      if (db) {
        const [result] = await db.insert(schema.scores).values(data).returning();
        return result;
      }
      const newScore = {
        ...data,
        id: Math.max(...inMemoryScores.map(s => s.id), 0) + 1,
        examDate: new Date(),
      } as schema.Score;
      inMemoryScores.push(newScore);
      return newScore;
    },
  },
  
  categories: {
    findMany: async () => {
      if (db) {
        return await db.query.categories.findMany({
          where: schema.categories.isActive,
        });
      }
      return inMemoryCategories;
    },
    
    create: async (data: schema.NewCategory) => {
      if (db) {
        const [result] = await db.insert(schema.categories).values(data).returning();
        return result;
      }
      const newCategory = {
        ...data,
        id: Math.max(...inMemoryCategories.map(c => c.id), 0) + 1,
        createdAt: new Date(),
        isActive: true,
      } as schema.Category;
      inMemoryCategories.push(newCategory);
      return newCategory;
    },
  },
};

export { db };
export * from './schema.js';