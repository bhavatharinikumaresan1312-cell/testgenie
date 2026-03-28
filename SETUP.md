# 🚀 TestGenie - Complete Setup Guide

## Production-Ready AI-Powered Test Generation Platform

This is a **complete, production-ready SaaS application** for generating test cases from code, APIs, and user stories.

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Python 3.10+** installed
- **Node.js 18+** and npm installed
- **MySQL 8.0+** installed and running
- **OpenAI API Key** (get from https://platform.openai.com/api-keys)
- **Google OAuth Client ID** (optional, for Google login)

---

## 🗄️ Database Setup

### Step 1: Create Database

```bash
# Login to MySQL
mysql -u root -p

# Run the schema file
source database/schema.sql

# Or manually:
CREATE DATABASE testgen_ai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Step 2: Verify Tables

```sql
USE testgen_ai;
SHOW TABLES;
-- Should show: users, test_history, project_files, api_tests, user_activity
```

---

## ⚙️ Backend Setup

### Step 1: Navigate to Backend

```bash
cd backend
```

### Step 2: Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Mac/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure Environment

Copy `.env.example` to `.env`:

```bash
copy .env.example .env    # Windows
cp .env.example .env      # Mac/Linux
```

Edit `backend/.env` with your credentials:

```env
# OpenAI Configuration (REQUIRED)
OPENAI_API_KEY=sk-proj-your-actual-openai-key-here
OPENAI_MODEL=gpt-4o

# Database Configuration (REQUIRED)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=testgen_ai

# JWT Authentication (REQUIRED)
JWT_SECRET_KEY=generate-a-long-random-secret-key-here
JWT_EXPIRE_MINUTES=10080

# Google OAuth (OPTIONAL - for Google login)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# Application
APP_ENV=development
CORS_ORIGINS=http://localhost:5173,http://localhost:5174
```

### Step 5: Generate JWT Secret

**Windows PowerShell:**
```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

**Mac/Linux:**
```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

Copy the output and paste it as `JWT_SECRET_KEY` in `.env`

### Step 6: Test Database Connection

```bash
python -c "from database.connection import engine; print('✓ Database connected successfully')"
```

### Step 7: Start Backend Server

```bash
uvicorn main:app --reload --port 8000
```

Or use the batch file:
```bash
..\start-backend.bat    # Windows
```

Backend will run at: **http://localhost:8000**
API Docs at: **http://localhost:8000/docs**

---

## 🎨 Frontend Setup

### Step 1: Navigate to Frontend

```bash
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

Create `frontend/.env`:

```env
# Google OAuth Client ID (same as backend)
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### Step 4: Start Development Server

```bash
npm run dev
```

Or use the batch file:
```bash
..\start-frontend.bat    # Windows
```

Frontend will run at: **http://localhost:5173**

---

## 🔐 Google OAuth Setup (Optional)

### Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure consent screen if prompted
6. Application type: **Web application**
7. Add authorized JavaScript origins:
   - `http://localhost:5173`
   - `http://localhost:5174`
8. Add authorized redirect URIs:
   - `http://localhost:5173`
   - `http://localhost:5174`
9. Copy the **Client ID**

### Step 2: Update Environment Files

Add the Client ID to both:
- `backend/.env` → `GOOGLE_CLIENT_ID=...`
- `frontend/.env` → `VITE_GOOGLE_CLIENT_ID=...`

---

## 🧪 Testing the Application

### 1. Create a Test User

**Option A: Via API (Postman/curl)**

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test@1234"
  }'
```

**Option B: Via Frontend**

1. Open http://localhost:5173
2. Click **Register**
3. Fill in the form
4. Submit

### 2. Login

1. Navigate to http://localhost:5173/login
2. Enter credentials
3. You'll be redirected to the dashboard

### 3. Generate Tests

**Code Test:**
1. Click **Generate Tests** or navigate to `/generator?type=code`
2. Paste Python/Java/JavaScript code
3. Click **Generate Tests**
4. View results in the output panel

**API Test:**
1. Navigate to `/generator?type=api`
2. Enter API details (method, URL, body)
3. Generate tests

**User Story Test:**
1. Navigate to `/generator?type=user`
2. Write a user story
3. Generate acceptance tests

### 4. View History

1. Navigate to `/history`
2. See all previously generated tests
3. Click **View Details** to see full output
4. Click **Load in Generator** to re-run

### 5. Try Live Demo

1. Navigate to `/demo`
2. Select a demo type (Code/API/User Story)
3. Click **Run Demo**
4. Watch the simulated AI generation

---

## 📁 Project Structure

```
TestGenie/
├── backend/
│   ├── ai_engine/          # OpenAI integration
│   ├── auth/               # JWT + Google OAuth
│   ├── database/           # SQLAlchemy models
│   ├── models/             # Pydantic schemas
│   ├── routes/             # API endpoints
│   ├── services/           # Business logic
│   ├── utils/              # Helpers
│   ├── main.py             # FastAPI app
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # Auth context
│   │   ├── hooks/          # Custom hooks
│   │   ├── services/       # API clients
│   │   ├── store/          # Zustand store
│   │   └── types/          # TypeScript types
│   ├── package.json
│   └── .env
├── database/
│   └── schema.sql          # MySQL schema
├── start-backend.bat       # Quick start script
├── start-frontend.bat      # Quick start script
└── README.md
```

---

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/google` - Login with Google OAuth
- `GET /api/auth/me` - Get current user

### Test Generation

- `POST /api/generate-tests` - Generate tests (code/api/user_story)
- `GET /api/history` - Get user's test history (paginated)
- `DELETE /api/history/{id}` - Delete history entry

### Project Upload

- `POST /api/upload-project` - Upload project files (zip or multiple files)
- `POST /api/generate-file-tests` - Generate tests for single file
- `POST /api/generate-all-tests` - Generate tests for all files

### API Intelligence

- `POST /api/analyze-api` - Analyze API endpoint
- `POST /api/mock-api` - Generate mock API response

---

## 🎯 Key Features

### ✅ Implemented Features

1. **Multi-Input Test Generation**
   - Code snippets (Python, Java, JavaScript)
   - REST API endpoints
   - User stories/requirements

2. **Error Detection + Auto-Fix**
   - Syntax error detection
   - Auto-correction suggestions
   - Validation before generation

3. **Authentication System**
   - JWT-based authentication
   - Google OAuth integration
   - Password hashing (bcrypt)
   - Protected routes

4. **User History**
   - Save all generated tests
   - Pagination & search
   - Filter by type
   - Re-run previous tests
   - Delete entries

5. **Project Upload**
   - Upload zip files or multiple files
   - Parse functions/classes
   - Generate tests per file
   - Bulk test generation

6. **Live Interactive Demo**
   - Code demo with typing animation
   - API demo
   - User story demo
   - Step-by-step simulation

7. **Production-Ready UI**
   - Vercel/Stripe-level design
   - Responsive layout
   - Loading states
   - Error handling
   - Toast notifications
   - Skeleton loaders

8. **Database Integration**
   - MySQL with SQLAlchemy
   - User management
   - Test history persistence
   - Project files storage

---

## 🚀 Production Deployment

### Backend (FastAPI)

**Option 1: Docker**

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Option 2: Traditional Server**

```bash
# Install dependencies
pip install -r requirements.txt

# Run with gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend (React)

**Build for Production:**

```bash
cd frontend
npm run build
```

**Deploy to:**
- **Vercel**: `vercel deploy`
- **Netlify**: `netlify deploy --prod`
- **AWS S3 + CloudFront**
- **Nginx**: Serve `dist/` folder

### Environment Variables (Production)

Update `.env` files with production values:

```env
# Backend
APP_ENV=production
CORS_ORIGINS=https://yourdomain.com
DB_HOST=your-production-db-host
JWT_SECRET_KEY=use-a-strong-secret-in-production

# Frontend
VITE_API_URL=https://api.yourdomain.com
```

---

## 🐛 Troubleshooting

### Database Connection Error

```
RuntimeError: DB_USER and DB_PASSWORD must be set
```

**Solution:** Ensure `DB_USER` and `DB_PASSWORD` are set in `backend/.env`

### OpenAI API Error

```
ValueError: OPENAI_API_KEY is not configured
```

**Solution:** Add valid OpenAI API key to `backend/.env`

### Google OAuth Not Working

**Solution:**
1. Verify `GOOGLE_CLIENT_ID` is set in both backend and frontend `.env`
2. Check authorized origins in Google Cloud Console
3. Ensure redirect URIs match your frontend URL

### Port Already in Use

```
ERROR: [Errno 10048] error while attempting to bind on address
```

**Solution:** Change port in start command:
```bash
uvicorn main:app --reload --port 8001  # Backend
npm run dev -- --port 5174             # Frontend
```

### MySQL Connection Refused

**Solution:**
1. Ensure MySQL is running: `mysql -u root -p`
2. Verify credentials in `.env`
3. Check firewall settings

---

## 📊 Performance Optimization

### Backend

- **Connection Pooling**: Already configured (pool_size=10)
- **Caching**: Add Redis for session storage
- **Rate Limiting**: Add rate limiting middleware
- **Async Operations**: Already using async/await

### Frontend

- **Code Splitting**: Already using lazy loading
- **Bundle Size**: Optimize with `vite build --analyze`
- **CDN**: Serve static assets from CDN
- **Compression**: Enable gzip/brotli

---

## 🔒 Security Checklist

- [x] Password hashing (bcrypt)
- [x] JWT authentication
- [x] CORS configuration
- [x] SQL injection prevention (SQLAlchemy ORM)
- [x] Input validation (Pydantic)
- [x] Protected routes
- [ ] Rate limiting (add in production)
- [ ] HTTPS only (configure in production)
- [ ] Environment secrets (use secret manager)

---

## 📝 License

This project is proprietary and confidential.

---

## 🤝 Support

For issues or questions:
1. Check this setup guide
2. Review API documentation at `/docs`
3. Check application logs
4. Contact development team

---

## 🎉 Success!

If you've followed all steps, you should now have:

✅ Backend running at http://localhost:8000
✅ Frontend running at http://localhost:5173
✅ Database connected and tables created
✅ Authentication working (local + Google)
✅ Test generation working
✅ History saving and re-run working
✅ Live demos working

**Next Steps:**
1. Generate your first test case
2. Explore the live demo
3. Upload a project
4. Customize the UI/branding
5. Deploy to production

---

**Built with ❤️ using FastAPI, React, TypeScript, and GPT-4o**
