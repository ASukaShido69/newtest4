const express = require('express');
const cors = require('cors');
const path = require('path');

// Simple in-memory database for demo (replace with Neon in production)
let questions = [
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
  },
  {
    id: 3,
    questionText: 'การส่งหนังสือราชการควรใช้วิธีใด?',
    questionImage: null,
    options: [
      'ส่งทางอีเมลเท่านั้น',
      'ส่งตามระบบสารบรรณที่กำหนด',
      'ส่งด้วยตัวเองเท่านั้น',
      'ส่งทางโทรสารเท่านั้น'
    ],
    optionImages: [null, null, null, null],
    correctAnswer: 1,
    category: 'งานสารบรรณ',
    difficulty: 'easy',
    explanation: 'การส่งหนังสือราชการต้องเป็นไปตามระบบสารบรรณที่หน่วยงานกำหนด',
    tags: ['สารบรรณ', 'หนังสือราชการ'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

let scores = [];
let categories = [
  {
    id: 1,
    name: 'ความสามารถทั่วไป',
    description: 'การคิดเชิงตรรกะ การวิเคราะห์ และการแก้ปัญหา (30 ข้อ)',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 2,
    name: 'ภาษาไทย',
    description: 'ไวยากรณ์ การอ่าน การเขียน และการใช้ภาษาไทย (25 ข้อ)',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 3,
    name: 'คอมพิวเตอร์ (เทคโนโลยีสารสนเทศ)',
    description: 'ความรู้พื้นฐานคอมพิวเตอร์และเทคโนโลยีสารสนเทศ (25 ข้อ)',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 4,
    name: 'ภาษาอังกฤษ',
    description: 'ไวยากรณ์ คำศัพท์ การอ่าน และการเขียนภาษาอังกฤษ (30 ข้อ)',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 5,
    name: 'สังคม วัฒนธรรม จริยธรรม และอาเซียน',
    description: 'ความรู้เกี่ยวกับสังคมไทย วัฒนธรรม จริยธรรม และประชาคมอาเซียน (20 ข้อ)',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 6,
    name: 'กฎหมายที่ประชาชนควรรู้',
    description: 'กฎหมายพื้นฐานที่ประชาชนทั่วไปควรทราบ (20 ข้อ)',
    isActive: true,
    createdAt: new Date(),
  }
];

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Leo Exam API Server is running',
    timestamp: new Date().toISOString(),
    environment: 'development',
    database: process.env.DATABASE_URL ? 'Neon PostgreSQL' : 'In-Memory',
  });
});

// Questions endpoints
app.get('/api/questions', (req, res) => {
  const { limit, random, category } = req.query;
  
  let filteredQuestions = [...questions];
  
  // Filter by category if specified
  if (category) {
    filteredQuestions = filteredQuestions.filter(q => q.category === category);
  }
  
  // Randomize if requested
  if (random === 'true') {
    filteredQuestions = filteredQuestions.sort(() => Math.random() - 0.5);
  }
  
  // Apply limit
  if (limit) {
    const numLimit = parseInt(limit, 10);
    if (!isNaN(numLimit)) {
      filteredQuestions = filteredQuestions.slice(0, numLimit);
    }
  }
  
  res.json(filteredQuestions);
});

app.get('/api/questions/stats/overview', (req, res) => {
  const stats = {
    total: questions.length,
    byCategory: questions.reduce((acc, q) => {
      acc[q.category] = (acc[q.category] || 0) + 1;
      return acc;
    }, {}),
    byDifficulty: questions.reduce((acc, q) => {
      acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
      return acc;
    }, {}),
  };
  
  res.json(stats);
});

// Categories endpoints
app.get('/api/categories', (req, res) => {
  res.json(categories);
});

// Scores endpoints
app.post('/api/scores', (req, res) => {
  const newScore = {
    id: scores.length + 1,
    ...req.body,
    examDate: new Date(),
  };
  scores.push(newScore);
  res.status(201).json(newScore);
});

app.get('/api/scores', (req, res) => {
  const { limit } = req.query;
  const numLimit = limit ? parseInt(limit, 10) : 10;
  
  const recentScores = scores
    .sort((a, b) => new Date(b.examDate) - new Date(a.examDate))
    .slice(0, numLimit);
  
  res.json(recentScores);
});

app.get('/api/scores/stats', (req, res) => {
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
});

// Admin endpoints
app.get('/api/admin/status', (req, res) => {
  res.json({
    isAuthenticated: false,
    user: null
  });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === 'admin' && password === 'leo2568') {
    res.json({
      success: true,
      message: 'Login successful',
      user: { username }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.get('/api/admin/dashboard', (req, res) => {
  const stats = {
    totalQuestions: questions.length,
    totalCategories: categories.length,
    totalExams: scores.length,
    questionsByCategory: questions.reduce((acc, q) => {
      acc[q.category] = (acc[q.category] || 0) + 1;
      return acc;
    }, {}),
    recentScores: scores.slice(-5),
    averageScore: scores.length > 0 
      ? scores.reduce((sum, s) => sum + s.score, 0) / scores.length 
      : 0,
  };
  
  res.json(stats);
});

// Serve static HTML for frontend testing
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="th">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Leo Exam - Police Sergeant Exam Practice</title>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: 'Sarabun', sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
            
            .container {
                background: white;
                padding: 2rem;
                border-radius: 15px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                text-align: center;
                max-width: 600px;
                width: 100%;
            }
            
            .logo {
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%);
                border-radius: 20px;
                margin: 0 auto 1.5rem;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 2rem;
                color: white;
            }
            
            h1 {
                color: #1e40af;
                font-size: 2.5rem;
                margin-bottom: 1rem;
                font-weight: 700;
            }
            
            p {
                color: #64748b;
                font-size: 1.1rem;
                margin-bottom: 2rem;
                line-height: 1.6;
            }
            
            .stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: 1rem;
                margin: 2rem 0;
            }
            
            .stat {
                background: #f8fafc;
                padding: 1rem;
                border-radius: 10px;
                border: 1px solid #e2e8f0;
            }
            
            .stat-number {
                font-size: 1.5rem;
                font-weight: 700;
                color: #1e40af;
            }
            
            .stat-label {
                font-size: 0.9rem;
                color: #64748b;
                margin-top: 0.25rem;
            }
            
            .buttons {
                display: flex;
                gap: 1rem;
                flex-wrap: wrap;
                justify-content: center;
                margin-top: 2rem;
            }
            
            .btn {
                padding: 0.75rem 1.5rem;
                border: none;
                border-radius: 8px;
                font-family: inherit;
                font-size: 1rem;
                font-weight: 500;
                cursor: pointer;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                transition: all 0.2s;
            }
            
            .btn-primary {
                background: #3B82F6;
                color: white;
            }
            
            .btn-primary:hover {
                background: #2563eb;
                transform: translateY(-1px);
            }
            
            .btn-secondary {
                background: #f1f5f9;
                color: #475569;
                border: 1px solid #e2e8f0;
            }
            
            .btn-secondary:hover {
                background: #e2e8f0;
                transform: translateY(-1px);
            }
            
            .api-info {
                background: #f0f9ff;
                border: 1px solid #bae6fd;
                border-radius: 10px;
                padding: 1rem;
                margin-top: 2rem;
                text-align: left;
            }
            
            .api-info h3 {
                color: #0369a1;
                margin-bottom: 0.5rem;
            }
            
            .api-info code {
                background: #e0f2fe;
                padding: 0.25rem 0.5rem;
                border-radius: 4px;
                font-family: 'Courier New', monospace;
                font-size: 0.9rem;
            }
            
            .endpoints {
                list-style: none;
                margin-top: 0.5rem;
            }
            
            .endpoints li {
                margin: 0.25rem 0;
                color: #0f172a;
            }
            
            @media (max-width: 480px) {
                .container {
                    padding: 1.5rem;
                }
                
                h1 {
                    font-size: 2rem;
                }
                
                .buttons {
                    flex-direction: column;
                }
                
                .btn {
                    width: 100%;
                    justify-content: center;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="logo">📚</div>
            <h1>Leo Exam</h1>
            <p>แอปพลิเคชันฝึกสอบตำรวจชั้นสัญญาบัตร<br>ระบบสอบจำลองที่สมจริง 150 ข้อ ใน 3 ชั่วโมง</p>
            
            <div class="stats">
                <div class="stat">
                    <div class="stat-number">${questions.length}</div>
                    <div class="stat-label">ข้อสอบ</div>
                </div>
                <div class="stat">
                    <div class="stat-number">${categories.length}</div>
                    <div class="stat-label">หมวดหมู่</div>
                </div>
                <div class="stat">
                    <div class="stat-number">${scores.length}</div>
                    <div class="stat-label">การสอบ</div>
                </div>
                <div class="stat">
                    <div class="stat-number">✅</div>
                    <div class="stat-label">พร้อมใช้งาน</div>
                </div>
            </div>
            
            <div class="buttons">
                <button class="btn btn-primary" onclick="testAPI()">
                    🚀 ทดสอบ API
                </button>
                <a href="/api/health" class="btn btn-secondary" target="_blank">
                    ❤️ Health Check
                </a>
                <button class="btn btn-secondary" onclick="showQuestions()">
                    📝 ดูข้อสอบ
                </button>
            </div>
            
            <div class="api-info">
                <h3>🔗 API Endpoints</h3>
                <ul class="endpoints">
                    <li><code>GET /api/health</code> - ตรวจสอบสถานะเซิร์ฟเวอร์</li>
                    <li><code>GET /api/questions</code> - ดึงข้อมูลข้อสอบ</li>
                    <li><code>GET /api/categories</code> - ดึงข้อมูลหมวดหมู่</li>
                    <li><code>POST /api/scores</code> - บันทึกผลสอบ</li>
                    <li><code>GET /api/admin/dashboard</code> - ข้อมูล Dashboard</li>
                </ul>
            </div>
        </div>
        
        <script>
            async function testAPI() {
                try {
                    const response = await fetch('/api/health');
                    const data = await response.json();
                    alert('✅ API ทำงานปกติ!\\n\\n' + JSON.stringify(data, null, 2));
                } catch (error) {
                    alert('❌ เกิดข้อผิดพลาด: ' + error.message);
                }
            }
            
            async function showQuestions() {
                try {
                    const response = await fetch('/api/questions?limit=3');
                    const questions = await response.json();
                    let output = '📝 ข้อสอบตัวอย่าง:\\n\\n';
                    questions.forEach((q, i) => {
                        output += \`\${i + 1}. \${q.questionText}\\n\`;
                        q.options.forEach((opt, j) => {
                            const marker = j === q.correctAnswer ? '✅' : '  ';
                            output += \`   \${marker} \${String.fromCharCode(65 + j)}. \${opt}\\n\`;
                        });
                        output += \`   📂 หมวด: \${q.category}\\n\\n\`;
                    });
                    alert(output);
                } catch (error) {
                    alert('❌ เกิดข้อผิดพลาด: ' + error.message);
                }
            }
        </script>
    </body>
    </html>
  `);
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Leo Exam server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🗄️ Database: ${process.env.DATABASE_URL ? 'Neon PostgreSQL' : 'In-Memory'}`);
  console.log(`🔗 Open: http://localhost:${PORT}`);
  console.log(`❤️ Health: http://localhost:${PORT}/api/health`);
  console.log('');
  console.log('📋 Available endpoints:');
  console.log('   GET  /api/health');
  console.log('   GET  /api/questions');
  console.log('   GET  /api/categories');
  console.log('   POST /api/scores');
  console.log('   GET  /api/admin/dashboard');
  console.log('');
  console.log('🎯 Admin credentials: admin / leo2568');
});