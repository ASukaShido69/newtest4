# 📚 คู่มือการติดตั้ง Neon Database สำหรับ Leo Exam

## 🎯 ภาพรวม

Neon เป็นฐานข้อมูล PostgreSQL แบบ Serverless ที่ทันสมัย เหมาะสำหรับแอปพลิเคชัน Leo Exam เพราะ:

- ⚡ **รวดเร็ว**: Auto-scaling และ connection pooling
- 🔒 **ปลอดภัย**: SSL encryption และ backup อัตโนมัติ
- 💰 **ประหยัด**: จ่ายตามการใช้งานจริง
- 🌍 **ทั่วโลก**: มี server ในเอเชียตะวันออกเฉียงใต้

## 📋 ขั้นตอนการติดตั้ง

### 1. สร้างบัญชี Neon

1. **เข้าเว็บไซต์**: https://neon.tech
2. **สมัครสมาชิก**: 
   - คลิก "Sign Up"
   - เลือก GitHub, Google หรือ Email
   - ยืนยันอีเมล (ถ้าจำเป็น)

### 2. สร้าง Project ใหม่

1. **คลิก "Create Project"**
2. **กำหนดค่า**:
   - **Project Name**: `leo-exam-database`
   - **Region**: `ap-southeast-1` (Singapore - ใกล้ประเทศไทย)
   - **PostgreSQL Version**: `15` (เวอร์ชันล่าสุด)
   - **Database Name**: `leo_exam`

### 3. รับ Connection String

หลังสร้าง project จะได้ connection string แบบนี้:

```
postgresql://username:password@host.pooler.ap-southeast-1.aws.neon.tech/dbname?sslmode=require
```

**ตัวอย่าง**:
```
postgresql://neondb_owner:npg_xxx@ep-broad-shape-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

### 4. ตั้งค่าในโปรเจกต์

แก้ไขไฟล์ `.env`:

```bash
# Database Configuration
DATABASE_URL=postgresql://your_connection_string_here

# Server Configuration
PORT=3001
NODE_ENV=development

# Session Secret
SESSION_SECRET=leo-exam-secret-key-2024

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=leo2568
```

### 5. รันเซิร์ฟเวอร์

```bash
npm install
npm run dev
```

## 🏗️ โครงสร้างฐานข้อมูล

Leo Exam ใช้ 3 ตาราง หลัก:

### 📝 ตาราง questions
```sql
- id: Primary key
- questionText: คำถาม (text)
- questionImage: รูปภาพคำถาม (text/base64)
- options: ตัวเลือก 4 ข้อ (jsonb)
- optionImages: รูปภาพตัวเลือก (jsonb)
- correctAnswer: คำตอบที่ถูก (integer 0-3)
- category: หมวดหมู่ (text)
- difficulty: ระดับความยาก (text)
- explanation: คำอธิบาย (text)
- tags: แท็ก (jsonb)
- isActive: สถานะใช้งาน (boolean)
- createdAt: วันที่สร้าง (timestamp)
- updatedAt: วันที่แก้ไข (timestamp)
```

### 📊 ตาราง scores
```sql
- id: Primary key
- totalQuestions: จำนวนข้อสอบทั้งหมด (integer)
- correctAnswers: จำนวนข้อที่ตอบถูก (integer)
- score: คะแนนเปอร์เซ็นต์ (integer)
- timeSpent: เวลาที่ใช้ (วินาที)
- categoryBreakdown: ผลตามหมวดหมู่ (jsonb)
- examDate: วันที่สอบ (timestamp)
- userAnswers: คำตอบของผู้ใช้ (jsonb)
```

### 📂 ตาราง categories
```sql
- id: Primary key
- name: ชื่อหมวดหมู่ (text)
- description: คำอธิบาย (text)
- isActive: สถานะใช้งาน (boolean)
- createdAt: วันที่สร้าง (timestamp)
```

## 🚀 API Endpoints

### 🔍 ข้อมูลทั่วไป
- `GET /api/health` - ตรวจสอบสถานะเซิร์ฟเวอร์
- `GET /api/questions` - ดึงข้อสอบ (รองรับ query parameters)
  - `?limit=150` - จำกัดจำนวน
  - `?random=true` - สุ่มลำดับ
  - `?category=กฎหมายตำรวจ` - กรองตามหมวดหมู่
- `GET /api/questions/stats/overview` - สถิติข้อสอบ
- `GET /api/categories` - ดึงหมวดหมู่ทั้งหมด

### 📝 การสอบ
- `POST /api/scores` - บันทึกผลสอบ
- `GET /api/scores` - ดึงผลสอบล่าสุด
- `GET /api/scores/stats` - สถิติผลสอบ

### 🔐 Admin Panel
- `POST /api/admin/login` - เข้าสู่ระบบ
- `GET /api/admin/status` - ตรวจสอบสิทธิ์
- `GET /api/admin/dashboard` - ข้อมูล dashboard
- `POST /api/admin/import-csv` - นำเข้าข้อสอบจาก CSV
- `GET /api/admin/export-csv` - ส่งออกข้อสอบเป็น CSV

## 📄 รูปแบบ CSV สำหรับนำเข้าข้อสอบ

```csv
คำถาม,ตัวเลือกA,ตัวเลือกB,ตัวเลือกC,ตัวเลือกD,คำตอบถูก(0-3),หมวดหมู่,ระดับความยาก,คำอธิบาย,แท็ก
"ข้อใดคือหน้าที่หลักของตำรวจ?","รักษาความสงบเรียบร้อย","จัดเก็บภาษี","ตัดสินคดีความ","ออกกฎหมาย",0,"กฎหมายตำรวจ","easy","หน้าที่หลักของตำรวจ","กฎหมาย;หน้าที่"
```

### คำอธิบายคอลัมน์:
- **คำถาม**: ข้อความคำถาม
- **ตัวเลือกA-D**: ตัวเลือก 4 ข้อ
- **คำตอบถูก**: เลข 0-3 (A=0, B=1, C=2, D=3)
- **หมวดหมู่**: ชื่อหมวดหมู่วิชา
- **ระดับความยาก**: easy, medium, hard
- **คำอธิบาย**: คำอธิบายเพิ่มเติม (ไม่บังคับ)
- **แท็ก**: แท็กคั่นด้วย ; (ไม่บังคับ)

## 🎯 หมวดหมู่วิชาที่รองรับ

1. **กฎหมายตำรวจ** - กฎหมายที่เกี่ยวข้องกับตำรวจ
2. **กฎหมายวิธีพิจารณาความอาญา** - ขั้นตอนการดำเนินคดี
3. **งานสารบรรณ** - การจัดการเอกสารราชการ
4. **ระเบียบข้าราชการตำรวจ** - ระเบียบข้าราชการ
5. **กฎหมายอาญา** - กฎหมายอาญาและการประยุกต์

## 🔧 การแก้ไขปัญหา

### ❌ ปัญหาที่พบบ่อย

1. **เชื่อมต่อฐานข้อมูลไม่ได้**
   - ตรวจสอบ `DATABASE_URL` ใน `.env`
   - ตรวจสอบอินเทอร์เน็ต
   - ระบบจะใช้ in-memory storage หากเชื่อมต่อไม่ได้

2. **npm install ไม่ได้**
   - ใช้ `npm install --force`
   - ลบ `node_modules` และ `package-lock.json` แล้วติดตั้งใหม่

3. **Authentication ไม่ทำงาน**
   - ตรวจสอบ session configuration
   - ลบ cookies ในบราวเซอร์

### ✅ การตรวจสอบ

1. **ทดสอบ API**:
   ```bash
   curl http://localhost:3001/api/health
   ```

2. **ทดสอบฐานข้อมูล**:
   ```bash
   curl http://localhost:3001/api/questions?limit=1
   ```

3. **ทดสอบ Admin**:
   ```bash
   curl -X POST http://localhost:3001/api/admin/login \
        -H "Content-Type: application/json" \
        -d '{"username":"admin","password":"leo2568"}'
   ```

## 📊 คุณสมบัติพิเศษ

### 🖼️ รองรับรูปภาพ
- ข้อสอบและตัวเลือกสามารถมีรูปภาพ
- เก็บเป็น Base64 ในฐานข้อมูล
- แสดงผลอัตโนมัติในระบบสอบ

### ⏱️ ระบบสอบแบบจริง
- จำกัดเวลา 3 ชั่วโมง (10,800 วินาที)
- นับเวลาถอยหลัง
- บันทึกเวลาที่ใช้ในแต่ละข้อ
- ส่งผลอัตโนมัติเมื่อหมดเวลา

### 📈 วิเคราะห์ผลสอบ
- คะแนนรวมและตามหมวดหมู่
- เฉลยพร้อมคำอธิบาย
- สถิติการสอบทั้งหมด
- ประวัติการสอบ

### 👥 ระบบ Admin
- เข้าสู่ระบบด้วย username/password
- จัดการข้อสอบ (เพิ่ม/แก้ไข/ลบ)
- นำเข้า/ส่งออก CSV
- ดู dashboard และสถิติ

## 🎉 สรุป

Leo Exam พร้อม Neon Database ให้ประสบการณ์การสอบที่สมจริง:

- ✅ **ระบบสอบ 150 ข้อ 3 ชั่วโมง**
- ✅ **รองรับภาษาไทยและรูปภาพ**
- ✅ **ฐานข้อมูล PostgreSQL บนคลาวด์**
- ✅ **Admin panel ครบครัน**
- ✅ **วิเคราะห์ผลสอบรายละเอียด**
- ✅ **Mobile-friendly design**

พร้อมใช้งานแล้ว! 🚀

---

## 📞 ช่วยเหลือเพิ่มเติม

หากมีปัญหาการใช้งาน สามารถ:
1. ตรวจสอบ console logs
2. ดู API response ใน Network tab
3. ทดสอบ endpoints ด้วย curl หรือ Postman
4. ตรวจสอบ environment variables

**Leo Exam** - ระบบฝึกสอบตำรวจชั้นสัญญาบัตรที่ทันสมัย ⚡