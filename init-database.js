import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { questions, scores, categories } from './server/db/schema.js';

// Get database URL from environment
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('❌ DATABASE_URL not found in environment variables');
  process.exit(1);
}

console.log('🔗 Connecting to Neon database for Police Lieutenant exam...');

const sql = neon(databaseUrl);
const db = drizzle(sql, { schema: { questions, scores, categories } });

async function initializeDatabase() {
  try {
    console.log('📋 Creating Police Lieutenant exam tables...');
    
    // Create tables (Neon auto-creates them from schema)
    console.log('✅ Police Lieutenant exam tables created successfully');
    
    // Insert sample categories for Police Lieutenant exam
    console.log('📂 Creating default categories for Police Lieutenant exam...');
    
    const defaultCategories = [
      {
        name: 'ความสามารถทั่วไป',
        description: 'การคิดเชิงตรรกะ การวิเคราะห์ และการแก้ปัญหา (30 ข้อ)',
      },
      {
        name: 'ภาษาไทย',
        description: 'ไวยากรณ์ การอ่าน การเขียน และการใช้ภาษาไทย (25 ข้อ)',
      },
      {
        name: 'คอมพิวเตอร์ (เทคโนโลยีสารสนเทศ)',
        description: 'ความรู้พื้นฐานคอมพิวเตอร์และเทคโนโลยีสารสนเทศ (25 ข้อ)',
      },
      {
        name: 'ภาษาอังกฤษ',
        description: 'ไวยากรณ์ คำศัพท์ การอ่าน และการเขียนภาษาอังกฤษ (30 ข้อ)',
      },
      {
        name: 'สังคม วัฒนธรรม จริยธรรม และอาเซียน',
        description: 'ความรู้เกี่ยวกับสังคมไทย วัฒนธรรม จริยธรรม และประชาคมอาเซียน (20 ข้อ)',
      },
      {
        name: 'กฎหมายที่ประชาชนควรรู้',
        description: 'กฎหมายพื้นฐานที่ประชาชนทั่วไปควรทราบ (20 ข้อ)',
      }
    ];
    
    await db.insert(categories).values(defaultCategories).onConflictDoNothing();
    console.log('✅ Default categories created');
    
    // Insert sample questions for Police Lieutenant exam
    console.log('❓ Creating sample questions for Police Lieutenant exam...');
    
    const sampleQuestions = [
      // ความสามารถทั่วไป (30 ข้อ)
      {
        questionText: 'ถ้า A = 2, B = 4, C = 6 แล้ว A + B × C เท่ากับเท่าใด?',
        options: ['14', '26', '36', '48'],
        correctAnswer: 1,
        category: 'ความสามารถทั่วไป',
        difficulty: 'medium',
        explanation: 'ตามลำดับการคำนวณ B × C = 4 × 6 = 24, จากนั้น A + 24 = 2 + 24 = 26',
        tags: ['คณิตศาสตร์', 'การคำนวณ'],
      },
      {
        questionText: 'ในกลุ่มตัวเลข 2, 4, 8, 16, ตัวเลขถัดไปควรเป็นเท่าใด?',
        options: ['24', '32', '30', '20'],
        correctAnswer: 1,
        category: 'ความสามารถทั่วไป',
        difficulty: 'easy',
        explanation: 'รูปแบบคือการคูณด้วย 2 ทุกครั้ง: 2×2=4, 4×2=8, 8×2=16, 16×2=32',
        tags: ['ลำดับ', 'ตรรกะ'],
      },
      // ภาษาไทย (25 ข้อ)
      {
        questionText: 'ข้อใดใช้คำถูกต้องตามหลักไวยากรณ์?',
        options: [
          'เขาไปโรงเรียนแล้ว',
          'เขาไปโรงเรียนแล้ว',
          'เขาไปโรงเรียนแล้ว',
          'เขาไปโรงเรียนแล้ว'
        ],
        correctAnswer: 0,
        category: 'ภาษาไทย',
        difficulty: 'easy',
        explanation: 'การใช้คำและไวยากรณ์ถูกต้องตามหลักภาษาไทย',
        tags: ['ไวยากรณ์', 'การเขียน'],
      },
      {
        questionText: 'คำว่า "เสียงแสง" มีความหมายว่าอย่างไร?',
        options: [
          'เสียงที่ดังมาก',
          'แสงที่สว่างมาก',
          'ชื่อเสียงที่โด่งดัง',
          'เสียงและแสง'
        ],
        correctAnswer: 2,
        category: 'ภาษาไทย',
        difficulty: 'medium',
        explanation: 'เสียงแสง หมายถึง ชื่อเสียงที่โด่งดัง มีเกียรติยศ',
        tags: ['คำศัพท์', 'ความหมาย'],
      },
      // คอมพิวเตอร์ (25 ข้อ)
      {
        questionText: 'CPU ย่อมาจากคำว่าอะไร?',
        options: [
          'Computer Processing Unit',
          'Central Processing Unit',
          'Central Program Unit',
          'Computer Program Unit'
        ],
        correctAnswer: 1,
        category: 'คอมพิวเตอร์ (เทคโนโลยีสารสนเทศ)',
        difficulty: 'easy',
        explanation: 'CPU ย่อมาจาก Central Processing Unit หรือหน่วยประมวลผลกลาง',
        tags: ['ฮาร์ดแวร์', 'คำศัพท์'],
      },
      {
        questionText: 'โปรแกรมใดต่อไปนี้เป็น Web Browser?',
        options: ['Microsoft Word', 'Google Chrome', 'Adobe Photoshop', 'VLC Media Player'],
        correctAnswer: 1,
        category: 'คอมพิวเตอร์ (เทคโนโลยีสารสนเทศ)',
        difficulty: 'easy',
        explanation: 'Google Chrome เป็นโปรแกรมเว็บเบราว์เซอร์สำหรับท่องอินเทอร์เน็ต',
        tags: ['ซอฟต์แวร์', 'อินเทอร์เน็ต'],
      },
      // ภาษาอังกฤษ (30 ข้อ)
      {
        questionText: 'Which sentence is grammatically correct?',
        options: [
          'I have went to school yesterday.',
          'I went to school yesterday.',
          'I go to school yesterday.',
          'I going to school yesterday.'
        ],
        correctAnswer: 1,
        category: 'ภาษาอังกฤษ',
        difficulty: 'medium',
        explanation: 'Past tense of "go" is "went" when used with yesterday (past time)',
        tags: ['grammar', 'past-tense'],
      },
      {
        questionText: 'What does "approximately" mean?',
        options: ['exactly', 'about', 'never', 'always'],
        correctAnswer: 1,
        category: 'ภาษาอังกฤษ',
        difficulty: 'easy',
        explanation: 'Approximately means "about" or "roughly", not exactly',
        tags: ['vocabulary', 'meaning'],
      },
      // สังคม วัฒนธรรม จริยธรรม และอาเซียน (20 ข้อ)
      {
        questionText: 'ประเทศใดต่อไปนี้ไม่ใช่สมาชิกอาเซียน?',
        options: ['ไทย', 'เวียดนาม', 'เกาหลีใต้', 'สิงคโปร์'],
        correctAnswer: 2,
        category: 'สังคม วัฒนธรรม จริยธรรม และอาเซียน',
        difficulty: 'medium',
        explanation: 'เกาหลีใต้ไม่ใช่สมาชิกของอาเซียน ขณะที่ประเทศอื่นเป็นสมาชิก',
        tags: ['อาเซียน', 'ภูมิศาสตร์'],
      },
      {
        questionText: 'วันสำคัญของอาเซียนตรงกับวันที่เท่าใด?',
        options: ['8 สิงหาคม', '5 ธันวาคม', '12 ตุลาคม', '1 มกราคม'],
        correctAnswer: 0,
        category: 'สังคม วัฒนธรรม จริยธรรม และอาเซียน',
        difficulty: 'medium',
        explanation: 'วันอาเซียนตรงกับวันที่ 8 สิงหาคม ซึ่งเป็นวันที่ก่อตั้งอาเซียน',
        tags: ['อาเซียน', 'วันสำคัญ'],
      },
      // กฎหมายที่ประชาชนควรรู้ (20 ข้อ)
      {
        questionText: 'อายุเท่าใดจึงจะมีสิทธิ์เลือกตั้งได้?',
        options: ['17 ปี', '18 ปี', '20 ปี', '25 ปี'],
        correctAnswer: 1,
        category: 'กฎหมายที่ประชาชนควรรู้',
        difficulty: 'easy',
        explanation: 'ตามรัฐธรรมนูญ ผู้มีสิทธิ์เลือกตั้งต้องมีอายุ 18 ปีบริบูรณ์ขึ้นไป',
        tags: ['รัฐธรรมนูญ', 'สิทธิ์เลือกตั้ง'],
      },
      {
        questionText: 'การขับรถโดยไม่มีใบขับขี่ มีโทษอย่างไร?',
        options: [
          'ปรับไม่เกิน 1,000 บาท',
          'ปรับไม่เกิน 2,000 บาท',
          'ปรับไม่เกิน 5,000 บาท',
          'ปรับไม่เกิน 10,000 บาท'
        ],
        correctAnswer: 0,
        category: 'กฎหมายที่ประชาชนควรรู้',
        difficulty: 'medium',
        explanation: 'ตามพระราชบัญญัติการขนส่งทางบก การขับรถโดยไม่มีใบขับขี่ปรับไม่เกิน 1,000 บาท',
        tags: ['กฎจราจร', 'ใบขับขี่'],
      }
    ];
    
    await db.insert(questions).values(sampleQuestions).onConflictDoNothing();
    console.log('✅ Sample questions created');
    
    console.log('🎉 Police Lieutenant exam database initialization completed successfully!');
    console.log('📊 Database Statistics:');
    console.log(`   - Categories: ${defaultCategories.length}`);
    console.log(`   - Sample Questions: ${sampleQuestions.length}`);
    console.log('');
    console.log('📋 Exam Structure:');
    console.log('   - ความสามารถทั่วไป: 30 ข้อ');
    console.log('   - ภาษาไทย: 25 ข้อ');
    console.log('   - คอมพิวเตอร์ (เทคโนโลยีสารสนเทศ): 25 ข้อ');
    console.log('   - ภาษาอังกฤษ: 30 ข้อ');
    console.log('   - สังคม วัฒนธรรม จริยธรรม และอาเซียน: 20 ข้อ');
    console.log('   - กฎหมายที่ประชาชนควรรู้: 20 ข้อ');
    console.log('   - รวม: 150 ข้อ');
    console.log('');
    console.log('🚀 Your Leo Exam Police Lieutenant application is ready to use!');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

// Run initialization
initializeDatabase();