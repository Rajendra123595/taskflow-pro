# TaskFlow

A premium, production-ready task management web application built with the MERN stack. TaskFlow delivers a clean, minimal interface inspired by Linear, Notion, Stripe, and Vercel — designed to feel like a modern SaaS product.

![TaskFlow Dashboard](./docs/screenshots/dashboard.png)
![TaskFlow Tasks](./docs/screenshots/tasks.png)

> Screenshot placeholders — add your own captures after running the app locally.

---

## Features

### Core
- Create, read, update, and delete tasks
- RESTful API with MongoDB persistence
- Form validation (client + server)
- Responsive design (desktop, tablet, mobile)
- Dynamic UI updates with optimistic rendering

### Premium
- **Dashboard analytics** — total, completed, pending, overdue, completion %
- **Progress ring & bar** with animated transitions
- **Search** tasks by title and description
- **Filter** by status, priority, and category
- **Sort** by newest, oldest, due date, priority, completion
- **Pagination** for large task lists
- **Empty states** and **loading skeletons**
- **Confirmation dialog** before delete
- **Toast notifications** for all actions
- **Character counters** on title and description
- **Auto-focus** on modal open
- **Keyboard shortcuts** — `Ctrl+N` new task, `/` focus search, `Esc` close
- **Sticky navbar** and **responsive sidebar**
- **Framer Motion** animations throughout
- **Error boundary** and **404 page**

---

## Tech Stack

| Layer      | Technologies |
|------------|--------------|
| Frontend   | React 19, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, React Hot Toast, Lucide React, Framer Motion |
| Backend    | Node.js, Express.js, MongoDB, Mongoose, dotenv, cors, helmet, express-validator |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas |

---

## Folder Structure

```
task-manager/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   ├── taskValidation.js
│   │   └── validate.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskFilters.jsx
│   │   │   └── TaskModal.jsx
│   │   ├── constants/
│   │   │   └── task.js
│   │   ├── context/
│   │   │   └── TaskContext.jsx
│   │   ├── hooks/
│   │   │   ├── useDebounce.js
│   │   │   └── useKeyboardShortcuts.js
│   │   ├── layouts/
│   │   │   ├── MainLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── NotFound.jsx
│   │   │   └── Tasks.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── taskService.js
│   │   ├── utils/
│   │   │   ├── date.js
│   │   │   └── validation.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
└── README.md
```

---

## Installation

### Prerequisites
- Node.js 18+
- MongoDB (local) or [MongoDB Atlas](https://www.mongodb.com/atlas) account

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd task-manager
```

### 2. Backend setup

```bash
cd backend
cp .env.example .env
npm install
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskflow
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable     | Description                          | Example |
|--------------|--------------------------------------|---------|
| `PORT`       | Server port                          | `5000` |
| `MONGODB_URI`| MongoDB connection string            | `mongodb+srv://user:pass@cluster.mongodb.net/taskflow` |
| `NODE_ENV`   | Environment                          | `development` or `production` |
| `CLIENT_URL` | Frontend URL for CORS                | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable       | Description              | Example |
|----------------|--------------------------|---------|
| `VITE_API_URL` | Backend API base URL     | `https://your-api.onrender.com/api` |

For local development, the Vite dev server proxies `/api` to `http://localhost:5000`, so `VITE_API_URL` can be omitted locally.

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Health Check

```
GET /api/health
```

### Tasks

| Method | Endpoint           | Description |
|--------|--------------------|-------------|
| GET    | `/api/tasks`       | List tasks (search, filter, sort, pagination) |
| GET    | `/api/tasks/stats`   | Dashboard statistics |
| POST   | `/api/tasks`       | Create a task |
| PUT    | `/api/tasks/:id`   | Update a task |
| DELETE | `/api/tasks/:id`   | Delete a task |

### Query Parameters (GET `/api/tasks`)

| Param      | Type   | Description |
|------------|--------|-------------|
| `search`   | string | Search title and description |
| `status`   | string | `pending`, `in-progress`, `completed` |
| `priority` | string | `low`, `medium`, `high` |
| `category` | string | Category name |
| `sortBy`   | string | `newest`, `oldest`, `due-date`, `priority`, `completion` |
| `page`     | number | Page number (default: 1) |
| `limit`    | number | Items per page (default: 9, max: 50) |

### Task Schema

```json
{
  "title": "string (3-80 chars, required)",
  "description": "string (max 300 chars)",
  "status": "pending | in-progress | completed",
  "priority": "low | medium | high",
  "category": "string",
  "dueDate": "ISO date string or null",
  "completedAt": "ISO date (auto-set when completed)",
  "createdAt": "ISO date (auto)",
  "updatedAt": "ISO date (auto)"
}
```

### Example: Create Task

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Review quarterly report",
    "description": "Check all financial metrics",
    "status": "pending",
    "priority": "high",
    "category": "Work",
    "dueDate": "2026-07-15"
  }'
```

---

## Deployment

### MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user and whitelist IP `0.0.0.0/0` (or your server IP)
3. Copy the connection string into `MONGODB_URI`

### Backend (Render)
1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your repository, set root directory to `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables: `MONGODB_URI`, `CLIENT_URL`, `NODE_ENV=production`

### Frontend (Vercel)
1. Import the project on [vercel.com](https://vercel.com)
2. Set root directory to `frontend`
3. Add environment variable: `VITE_API_URL=https://your-api.onrender.com/api`
4. Deploy

---

## Keyboard Shortcuts

| Shortcut   | Action |
|------------|--------|
| `Ctrl + N` | Open new task modal |
| `/`        | Focus search (on Tasks page) |
| `Esc`      | Close modal or sidebar |

---

## Design System

| Token            | Value     |
|------------------|-----------|
| Background       | `#F6F8FB` |
| Cards            | `#FFFFFF` |
| Primary          | `#4F46E5` |
| Success          | `#22C55E` |
| Warning          | `#F59E0B` |
| Danger           | `#EF4444` |
| Text             | `#1F2937` |
| Secondary Text   | `#6B7280` |
| Border           | `#E5E7EB` |

---

## License

MIT
