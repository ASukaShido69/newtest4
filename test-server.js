const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 3001;

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  // Health check endpoint
  if (req.url === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'OK',
      message: 'Leo Exam API Server is running',
      timestamp: new Date().toISOString(),
      environment: 'development'
    }));
    return;
  }
  
  // Mock questions endpoint
  if (req.url === '/api/questions' || req.url.startsWith('/api/questions?')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([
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
    ]));
    return;
  }
  
  // Mock admin status endpoint
  if (req.url === '/api/admin/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      isAuthenticated: false,
      user: null
    }));
    return;
  }
  
  // Mock categories endpoint
  if (req.url === '/api/categories') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([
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
    ]));
    return;
  }
  
  // 404 for API routes
  if (req.url.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'API endpoint not found' }));
    return;
  }
  
  // Serve static files (basic implementation)
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
  
  // Security check
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    
    const ext = path.extname(filePath);
    const contentType = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml'
    }[ext] || 'text/plain';
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(port, () => {
  console.log(`🚀 Leo Exam test server running on port ${port}`);
  console.log(`📊 Environment: development`);
  console.log(`🔗 Health check: http://localhost:${port}/api/health`);
  console.log(`📋 API endpoints available:`);
  console.log(`  - GET /api/health`);
  console.log(`  - GET /api/questions`);
  console.log(`  - GET /api/categories`);
  console.log(`  - GET /api/admin/status`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n📝 Shutting down server gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});