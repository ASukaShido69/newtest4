# Leo Exam - Police Sergeant Exam Practice Application

## 🎯 Overview

Leo Exam is a minimalist, Instagram-style web application designed for Thai police sergeant exam preparation. The application provides a single-user exam simulation platform with 150 questions across multiple categories within a 3-hour time limit.

### ✨ Key Features

- **Complete Exam Simulation**: 150 questions, 3-hour time limit
- **Thai Language Support**: Full support with Sarabun font
- **Image Integration**: Questions and answers with Base64 image support
- **Category Management**: Multiple subject categories including งานสารบรรณ
- **Admin Panel**: Complete content management system
- **CSV Import/Export**: Bulk question management
- **Real-time Results**: Detailed score analysis and history
- **Mobile-First Design**: Instagram-style responsive interface

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Optional: PostgreSQL database (uses in-memory storage by default)

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
```

3. **Start the development server:**
```bash
npm run dev
```

4. **Access the application:**
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api
- **Admin Panel**: http://localhost:5173/admin/login
  - Username: `admin`
  - Password: `leo2568`

## 🏗️ Project Structure

```
leo-exam/
├── src/                    # Frontend React application
│   ├── components/         # Reusable UI components
│   ├── pages/             # Main application pages
│   ├── lib/               # Utilities and API helpers
│   └── types/             # TypeScript type definitions
├── server/                # Backend Express.js application
│   ├── db/               # Database schema and connection
│   ├── routes/           # API route handlers
│   └── middleware/       # Express middleware
└── dist/                 # Production build output
```

## 🎮 Usage Guide

### For Students

1. **Take Practice Exam:**
   - Visit the homepage
   - Click "เริ่มทำข้อสอบ" (Start Exam)
   - Answer 150 questions within 3 hours
   - Review results and explanations

2. **View Results:**
   - Check latest exam results
   - Review answer explanations
   - Track performance statistics

### For Administrators

1. **Login to Admin Panel:**
   - Go to `/admin/login`
   - Use credentials: admin/leo2568

2. **Manage Questions:**
   - Create new questions manually
   - Import questions via CSV
   - Edit or delete existing questions
   - Export questions to CSV

3. **Monitor System:**
   - View exam statistics
   - Track user performance
   - Manage question categories

## 📝 CSV Import Format

For bulk question import, use this CSV format:

```csv
คำถาม,ตัวเลือกA,ตัวเลือกB,ตัวเลือกC,ตัวเลือกD,คำตอบที่ถูก(0-3),หมวดหมู่,ระดับความยาก,คำอธิบาย,แท็ก
"ข้อใดคือหน้าที่หลักของตำรวจ?","รักษาความสงบเรียบร้อย","จัดเก็บภาษี","ตัดสินคดีความ","ออกกฎหมาย",0,"กฎหมายตำรวจ","easy","หน้าที่หลักของตำรวจ","กฎหมาย;หน้าที่"
```

### CSV Fields:
- **คำถาม**: Question text
- **ตัวเลือกA-D**: Answer options A through D
- **คำตอบที่ถูก**: Correct answer index (0-3)
- **หมวดหมู่**: Category name
- **ระดับความยาก**: Difficulty (easy/medium/hard)
- **คำอธิบาย**: Optional explanation
- **แท็ก**: Semicolon-separated tags

## 🗄️ Database Configuration

### Using PostgreSQL (Production)

1. **Set up PostgreSQL database**
2. **Configure environment variables:**
```bash
DATABASE_URL=postgresql://username:password@localhost:5432/leo_exam
```

3. **Run database migrations:**
```bash
npm run db:push
```

### Using In-Memory Storage (Development)

If no `DATABASE_URL` is provided, the application will use in-memory storage with sample data.

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start both client and server
npm run dev:client       # Start only frontend
npm run dev:server       # Start only backend

# Building
npm run build           # Build both client and server
npm run build:client    # Build frontend only
npm run build:server    # Build backend only

# Database
npm run db:generate     # Generate database migrations
npm run db:migrate      # Run database migrations
npm run db:push         # Push schema to database
npm run db:studio       # Open Drizzle Studio

# Quality
npm run lint           # Run ESLint
npm run type-check     # Run TypeScript type checking
```

### Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Radix UI components
- TanStack Query for state management
- Wouter for routing

**Backend:**
- Node.js with Express
- TypeScript
- Drizzle ORM
- PostgreSQL/In-memory storage
- Session-based authentication

## 🚢 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables

Required for production:

```bash
NODE_ENV=production
DATABASE_URL=your_postgresql_url
SESSION_SECRET=your_secure_session_secret
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_secure_password
```

## 🔐 Security

- Session-based authentication
- CSRF protection
- Input validation with Zod
- SQL injection prevention via ORM
- File upload restrictions

## 🌍 Internationalization

- Full Thai language support
- Sarabun font integration
- Proper Thai text rendering
- Thai date/time formatting

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Errors:**
   - Check `DATABASE_URL` format
   - Verify database is running
   - App will fallback to in-memory storage

2. **Build Errors:**
   - Clear `node_modules` and reinstall
   - Check Node.js version (18+ required)
   - Verify TypeScript configuration

3. **Authentication Issues:**
   - Check session configuration
   - Verify admin credentials in `.env`
   - Clear browser cookies

### Getting Help

1. Check console logs for errors
2. Verify environment variables
3. Test API endpoints directly
4. Check database connectivity

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Thai Police Department for exam requirements
- React and TypeScript communities
- Tailwind CSS and Radix UI teams
- Contributors and testers

---

**Leo Exam** - Empowering Thai police sergeant exam preparation with modern web technology.