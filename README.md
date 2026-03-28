# 🧪 TestGenie — AI-Powered Test Generation Platform

> **Production-ready SaaS platform** that generates comprehensive test cases from code, APIs, and user stories using GPT-4o.

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.2+-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9+-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?style=flat&logo=mysql)](https://www.mysql.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?style=flat&logo=openai)](https://openai.com/)

---

## ✨ Features

### 🎯 Core Capabilities

- **Multi-Input Test Generation**
  - 📝 Code snippets (Python, Java, JavaScript)
  - 🌐 REST API endpoints
  - 📋 User stories & requirements

- **Intelligent Error Detection**
  - 🔍 Syntax error detection
  - 🔧 Auto-fix suggestions
  - ✅ Input validation & correction

- **Production-Ready Output**
  - ✨ Pytest, JUnit, Jest test suites
  - 📊 Positive, negative, edge, and boundary cases
  - 💻 Executable test code with imports

### 🔐 Authentication & Security

- JWT-based authentication
- Google OAuth integration
- Password hashing (bcrypt)
- Protected API routes
- Session management

### 📊 User Features

- **Test History**
  - Save all generated tests
  - Pagination & search
  - Filter by type
  - Re-run previous tests
  - Delete entries

- **Project Upload**
  - Upload zip files or multiple files
  - Parse functions/classes automatically
  - Generate tests per file
  - Bulk test generation

- **Live Interactive Demo**
  - Code demo with typing animation
  - API endpoint demo
  - User story demo
  - Step-by-step AI simulation

### 🎨 UI/UX

- Vercel/Stripe-level design quality
- Fully responsive layout
- Dark/light mode support
- Loading states & skeleton loaders
- Toast notifications
- Error handling
- Copy & download functionality

---

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL 8.0+
- OpenAI API Key

### 1. Clone & Setup Database

```bash
# Clone repository
git clone <repository-url>
cd TestGenie

# Initialize database
python init_database.py
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
OPENAI_API_KEY=your-openai-key
DB_USER=root
DB_PASSWORD=your-mysql-password
JWT_SECRET_KEY=your-secret-key
GOOGLE_CLIENT_ID=your-google-client-id  # Optional
```

**Frontend** (`frontend/.env`):
```env
VITE_GOOGLE_CLIENT_ID=your-google-client-id  # Optional
```

### 3. Start Services

**Option A: Using batch files (Windows)**
```bash
# Terminal 1
start-backend.bat

# Terminal 2
start-frontend.bat
```

**Option B: Manual start**
```bash
# Terminal 1 - Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

**Option C: Using Docker**
```bash
docker-compose up -d
```

### 4. Access Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## 📁 Project Structure

```
Tese Case Generator/
├── backend/
│   ├── ai_engine/
│   │   └── generator.py        # OpenAI prompt engine
│   ├── controllers/
│   ├── models/
│   │   └── schemas.py          # Pydantic models
│   ├── routes/
│   │   └── test_routes.py      # API endpoints
│   ├── services/
│   │   └── history_service.py  # In-memory history
│   ├── utils/
│   │   └── logger.py
│   ├── main.py                 # FastAPI app entry
│   ├── requirements.txt
│   └── .env
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── tabs/
│       │   │   ├── CodeTab.tsx
│       │   │   ├── ApiTab.tsx
│       │   │   └── UserStoryTab.tsx
│       │   ├── Navbar.tsx
│       │   ├── TabBar.tsx
│       │   ├── CodeEditor.tsx
│       │   ├── LanguageSelector.tsx
│       │   ├── TestCaseCard.tsx
│       │   └── OutputPanel.tsx
│       ├── pages/
│       │   ├── HomePage.tsx
│       │   └── GeneratorPage.tsx
│       ├── hooks/
│       │   └── useGenerator.ts
│       ├── services/
│       │   └── api.ts
│       ├── types/
│       │   └── index.ts
│       ├── lib/
│       │   └── utils.ts
│       └── styles/
│           └── globals.css
├── start-backend.bat
├── start-frontend.bat
└── README.md
```

---

## Setup Instructions

## VS Code Extension Development

The VS Code extension entrypoint at `extension/out/extension.js` must be run inside the VS Code Extension Host. Running it directly with plain `node` will fail because the `vscode` module is provided by VS Code at runtime.

Use this workflow for extension development:

```bash
cd extension
npm run compile
```

Then launch the `Run Frontend Extension` configuration from the workspace `.vscode/launch.json` file in VS Code.

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Edit .env and set your OPENAI_API_KEY

# Start server
python -m uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

### 3. Quick Start (Windows)

Double-click `start-backend.bat` and `start-frontend.bat` in separate terminals.

---

## API Reference

### POST /api/generate-tests

```json
{
  "type": "code | api | user_story",
  "content": "your code or story here",
  "language": "python | java | js",
  "apiDetails": {
    "method": "POST",
    "url": "https://api.example.com/users",
    "headers": { "Content-Type": "application/json" },
    "body": { "name": "string", "email": "string" }
  }
}
```

Response:
```json
{
  "testCases": [
    {
      "id": "tc_001",
      "name": "test_valid_user_creation",
      "category": "positive",
      "description": "Verify successful user creation with valid data",
      "input": { "name": "John Doe", "email": "john@example.com" },
      "expected_output": { "status": 201 },
      "assertions": ["Status code is 201", "Response contains user id"]
    }
  ],
  "executableTests": "import pytest\n...",
  "language": "python",
  "summary": { "total": 8, "positive": 2, "negative": 3, "edge": 2, "boundary": 1 }
}
```

### GET /api/health
### GET /api/history

---

## Sample Generated Output

For `POST /users` with body `{ "name": "string", "email": "string" }`:

**Pytest output:**
```python
import pytest
import requests

BASE_URL = "https://api.example.com"

def test_create_user_valid():
    response = requests.post(f"{BASE_URL}/users", json={"name": "John", "email": "john@test.com"})
    assert response.status_code == 201
    assert "id" in response.json()

def test_create_user_missing_email():
    response = requests.post(f"{BASE_URL}/users", json={"name": "John"})
    assert response.status_code == 422

def test_create_user_invalid_email():
    response = requests.post(f"{BASE_URL}/users", json={"name": "John", "email": "not-an-email"})
    assert response.status_code == 422

def test_create_user_empty_body():
    response = requests.post(f"{BASE_URL}/users", json={})
    assert response.status_code == 422

def test_create_user_large_name():
    response = requests.post(f"{BASE_URL}/users", json={"name": "A" * 10000, "email": "test@test.com"})
    assert response.status_code in [400, 422]
```

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Python FastAPI + Uvicorn            |
| AI Engine | OpenAI GPT-4o                       |
| Frontend  | React 18 + Vite + TypeScript        |
| Styling   | Tailwind CSS v4 + Framer Motion     |
| Editor    | Monaco Editor                       |
| Routing   | React Router v6                     |
