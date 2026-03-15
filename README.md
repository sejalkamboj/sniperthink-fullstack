# SniperThink — Full Stack Assignment

A production-grade full-stack application with:
- **Part 1 (Frontend):** Interactive Strategy Flow with scroll-based storytelling, unique per-step animations, and API-backed interest submission
- **Part 2 (Backend):** Distributed File Processing System with Redis/Bull queue, background workers, job status tracking, and PostgreSQL storage

---

## Project Structure

```
sniperthink/
├── frontend/               # React app (Part 1)
│   └── src/
│       ├── components/     # StrategyStep, InterestModal, FileUploader, ScrollProgressBar
│       ├── data/           # strategySteps.js — single source of truth for step content
│       ├── hooks/          # useScrollProgress, useInViewport, useInterest
│       └── services/       # api.js — all API calls
│
└── backend/                # Node.js + Express (Part 1 + Part 2)
    ├── controllers/        # fileController, jobController, interestController
    ├── routes/             # api.js — all routes
    ├── services/           # uploadService (multer config)
    ├── workers/            # fileProcessor.js — Bull consumer
    ├── models/             # Sequelize models (User, File, Job, Result)
    ├── config/             # database.js, queue.js
    ├── schema.sql          # Raw PostgreSQL schema
    └── server.js           # Express entry point
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Framer Motion, Axios |
| Backend | Node.js, Express.js |
| Queue | Redis + Bull |
| Database | PostgreSQL + Sequelize ORM |
| File Upload | Multer |
| PDF Parsing | pdf-parse |

---

## Prerequisites

- Node.js ≥ 18
- PostgreSQL ≥ 14
- Redis ≥ 6

---

## Setup Instructions

### 1. Clone and install

```bash
git clone <your-repo-url>
cd sniperthink

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env with your DB and Redis credentials
```

### 3. Create the database

```bash
psql -U postgres -c "CREATE DATABASE sniperthink_db;"
psql -U postgres -d sniperthink_db -f schema.sql
```

### 4. Start Redis

```bash
redis-server
# or via Docker:
docker run -d -p 6379:6379 redis:7-alpine
```

### 5. Run the backend server

```bash
cd backend
npm run dev        # starts Express on port 5000
```

### 6. Run the background worker (separate terminal)

```bash
cd backend
npm run worker     # starts Bull consumer (3 concurrent workers)
```

### 7. Run the frontend

```bash
cd frontend
npm start          # starts React on port 3000
```

---

## API Documentation

### Base URL: `http://localhost:5000/api`

---

### `POST /interest`
Submit interest in a strategy step.

**Request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "selectedStep": "Signal Detection"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Thanks John! We'll be in touch about \"Signal Detection\"."
}
```

---

### `POST /upload`
Upload a PDF or TXT file for async processing.

**Form-data:**
| Field | Type | Required |
|-------|------|----------|
| file | File (PDF/TXT, max 10MB) | ✓ |
| name | string | ✓ |
| email | string | ✓ |

**Response `201`:**
```json
{
  "message": "File uploaded successfully. Processing started.",
  "jobId": "uuid-here",
  "fileName": "document.pdf",
  "fileSize": 204800
}
```

---

### `GET /jobs/:jobId/status`
Poll the status of a processing job.

**Response `200`:**
```json
{
  "jobId": "12345",
  "status": "processing",
  "progress": 60,
  "attempts": 1,
  "fileName": "document.pdf",
  "createdAt": "2025-01-01T10:00:00Z",
  "updatedAt": "2025-01-01T10:00:05Z"
}
```

Job statuses: `pending` → `processing` → `completed` | `failed`

---

### `GET /jobs/:jobId/result`
Retrieve the processed results once `status === "completed"`.

**Response `200`:**
```json
{
  "jobId": "12345",
  "wordCount": 1200,
  "paragraphCount": 35,
  "topKeywords": ["system", "data", "process", "analysis", "model"],
  "processedAt": "2025-01-01T10:00:10Z"
}
```

---

### `GET /jobs`
List the 50 most recent jobs.

---

### `GET /health`
Health check endpoint.

---

## Queue & Worker Architecture

```
Client
  │
  ▼
POST /upload
  │  stores file to disk
  │  creates File + Job records (status: pending)
  │
  ▼
Bull Queue (Redis)
  │  job pushed with { jobId }
  │
  ▼
fileProcessor.js Worker (3 concurrent)
  │  picks job from queue
  │  marks status → processing
  │  reads file, extracts text
  │  calculates wordCount, paragraphCount, keywords
  │  stores Result in DB
  │  marks status → completed (or failed after 3 attempts)
  │
  ▼
Client polls GET /jobs/:id/status
  │  progress: 0 → 10 → 40 → 60 → 80 → 90 → 100
  │
  ▼
Client fetches GET /jobs/:id/result
```

### Concurrency & Safety
- 3 workers process jobs simultaneously
- Bull uses Redis SETNX-style locking → same job never processed twice
- Failed jobs retry up to 3 times with exponential backoff (2s, 4s, 8s)
- After 3 failures, job is marked `failed` permanently

---

## Frontend Architecture

### Animation Strategy
| Step | Animation |
|------|-----------|
| Signal Detection | Slide from left + rotate |
| Risk Calibration | Scale up from center |
| Strategy Execution | Slide from right + flip Y |
| Performance Analytics | Drop from top + skew |
| Portfolio Synthesis | Blur + rise |

- **Scroll-driven:** `ScrollProgressBar` uses Framer Motion's `useScroll` + `useTransform` to scale the top bar as the user scrolls
- **Viewport-triggered:** Each `StrategyStep` uses `IntersectionObserver` via `useInViewport` hook to fire entry animations
- **User interaction:** Cards have hover animations (icon shake, glow, card lift); "I'm Interested" button opens modal with async form submission

### Data Flow
- All step content lives in `src/data/strategySteps.js` — never hardcoded in JSX
- `strategySteps.map()` renders `StrategyStep` components dynamically
- API calls abstracted in `src/services/api.js`
- Custom hooks (`useInterest`, `useScrollProgress`) encapsulate side effects

---

## Deployment

### Backend (Railway / Render)
1. Set environment variables in your platform dashboard
2. Add a Redis addon
3. Add a PostgreSQL addon
4. Deploy backend: `npm start`
5. Deploy worker as a separate process: `npm run worker`

### Frontend (Vercel)
1. Set `REACT_APP_API_URL=https://your-backend-url/api`
2. Connect GitHub repo → Vercel auto-deploys on push
