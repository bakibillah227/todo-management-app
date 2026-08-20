# TaskFlow — Production-Grade Offline-First MERN Todo Platform

> A resilient, full-stack task management and productivity workspace built with **React 19**, **TypeScript**, **Express**, **MongoDB**, **Socket.io**, and **Tailwind CSS**. Featuring full offline-first IndexedDB caching, background mutation queue synchronization, real-time WebSocket broadcasting, calendar scheduling, data mobility (JSON/CSV/Markdown), automated test suites, and multi-stage Docker deployment.

---

## 🚀 Key Architectural Features

- **Real-Time WebSockets (`socket.io`)**: Instant multi-device sync emitting `todo:created`, `todo:updated`, `todo:deleted`, and `todo:toggled` events across user channels.
- **Offline-First Architecture (`idb` & Service Worker)**:
  - Instant client-side reads from IndexedDB.
  - Transparent offline mutation queue that auto-reconciles with the Express backend sequentially upon reconnect.
  - Full PWA support with installability, auto-updating Service Worker, and asset caching.
- **Interactive Scheduling Views**:
  - **List View**: Dense productivity view with priority badges, categories, and checklist tracking.
  - **Kanban Board**: Drag-and-drop workflow across *To Do*, *In Progress*, and *Completed* columns.
  - **Calendar View**: Month, Week, and Day views with visual scheduling.
- **Data Mobility & Print Optimization**:
  - Export workspace to **JSON** (full schema backup), **CSV** (spreadsheet format), and **Markdown** checklists.
  - Import CSV and JSON files with schema validation and pre-import review table.
  - Custom `@media print` CSS optimized for physical paper and PDF generation.
- **DevOps & Production Readiness**:
  - Automated Unit & Integration Testing using **Vitest**, **React Testing Library**, and **Supertest**.
  - Multi-stage **Dockerfile** with lightweight production runtime.
  - **Docker Compose** container orchestration for Express server, MongoDB, and Mongo Express UI.
  - **GitHub Actions CI/CD** workflow with automated linting, test execution, and container build verification.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Motion (Framer Motion), Lucide Icons, Vite |
| **PWA & Offline** | Vite PWA Plugin, Workbox, IndexedDB (`idb`), Service Worker |
| **Real-time** | Socket.io Client & Server |
| **Backend** | Node.js, Express, Mongoose (MongoDB ORM), JWT Authentication, BcryptJS |
| **Testing** | Vitest, React Testing Library, Jest-DOM, JSDOM, Supertest |
| **DevOps** | Docker, Docker Compose, GitHub Actions CI/CD, esbuild |

---

## 📦 Getting Started

### 1. Prerequisites
- **Node.js**: v18.x or v20.x+
- **npm**: v9.x+
- **Docker & Docker Compose** *(Optional, for containerized run)*
- **MongoDB** *(Optional; the server automatically runs in high-reliability in-memory fallback mode if no database URI is supplied)*

### 2. Installation

Clone the repository and install dependencies:
```bash
git clone https://github.com/your-org/taskflow.git
cd taskflow
npm install
```

### 3. Environment Configuration

Copy the example environment file and configure your settings:
```bash
cp .env.example .env
```

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | HTTP port for Express server | `3000` |
| `NODE_ENV` | Environment mode (`development` or `production`) | `development` |
| `MONGODB_URI` | MongoDB connection URI string (optional in-memory fallback) | `mongodb://localhost:27017/taskflow` |
| `JWT_SECRET` | Secret key for signing and verifying JWT tokens | `super_secret_jwt_key_2026` |
| `DISABLE_HMR` | Disables HMR for containerized development environments | `false` |

---

## 🧪 Automated Testing Suite

TaskFlow includes a complete test suite covering backend controllers, REST API endpoints, and frontend components.

### Run All Tests (Single Pass)
```bash
npm test
```

### Run Vitest in Watch Mode
```bash
npm run test:watch
```

### Run Type Checking & Linter
```bash
npm run lint
```

### Test Suite Structure
```text
├── src/tests/
│   ├── setup.ts               # Test environment setup and matchers
│   ├── TodoCard.test.tsx      # Task card rendering, toggle, edit, delete, subtasks
│   ├── HeaderBar.test.tsx     # Search, filter, view switcher, new task triggers
│   └── TodoModal.test.tsx     # Form validation, subtask addition, submission
└── server/tests/
    ├── createTestApp.ts       # Supertest Express application bootstrap
    ├── authController.test.ts # User registration, login, JWT validation, profile
    └── todoController.test.ts # CRUD operations, query filters, completion toggle
```

---

## 🐳 Docker Deployment & Container Orchestration

Run the complete fullstack platform with one command:

```bash
docker compose up --build -d
```

### Services Started:
- **Application (`taskflow-app`)**: Accessible at `http://localhost:3000`
- **Database (`taskflow-mongodb`)**: MongoDB 7.0 listening on `localhost:27017` with persistent named volume `mongodb_data`
- **Admin UI (`taskflow-mongo-express`)**: MongoDB Web Admin interface accessible at `http://localhost:8081` (Credentials: `admin` / `password123`)

To stop all containers:
```bash
docker compose down
```

---

## 🔄 CI/CD Pipeline (GitHub Actions)

The `.github/workflows/ci.yml` workflow automatically runs on every push and pull request targeting `main`, `master`, or `develop`:

1. **Matrix Test Environment**: Executes across Node.js 18.x and 20.x.
2. **Lint Validation**: Runs `tsc --noEmit` to verify type safety.
3. **Automated Test Run**: Executes `vitest run` covering all unit and integration tests.
4. **Production Build**: Compiles Vite static assets and bundles the Express server using `esbuild`.
5. **Docker Build Verification**: Runs a Docker multi-stage build check using Buildx.

---

## 📡 REST API Reference

All protected endpoints require an `Authorization: Bearer <token>` header.

### Authentication
- `POST /api/auth/register` — Create new user account
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Fetch authenticated profile (Protected)

### Tasks
- `GET /api/todos` — List tasks with query filtering (`search`, `status`, `priority`, `category`, `tag`, `sort`)
- `POST /api/todos` — Create a new task with subtasks, tags, and category
- `GET /api/todos/:id` — Fetch task by ID
- `PATCH /api/todos/:id` — Update task fields
- `PATCH /api/todos/:id/toggle` — Toggle task completion status
- `DELETE /api/todos/:id` — Delete task

### System
- `GET /api/health` — System status, real-time socket health, database connection state

---

## 📄 License
MIT License © 2026 TaskFlow Engineering
