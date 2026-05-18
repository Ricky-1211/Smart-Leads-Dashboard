# Smart Leads Dashboard 📈

Smart Leads Dashboard is a production-grade, enterprise-ready **MERN (MongoDB, Express, React, Node)** Lead Management application fully written in **TypeScript**. It features a modern SaaS glassmorphic dashboard design, strict Role-Based Access Control (RBAC), advanced backend-powered query filters, JWT token rotation strategies, rich Recharts telemetry insights, and multi-container Docker deployment pipelines.

---

## 🚀 Key Features

* **Strict TypeScript Implementation**: 100% type-safe codebase, leveraging interface abstractions and avoiding `any` completely.
* **Role-Based Access Control (RBAC)**: Enforces boundaries between **Admin** (create/edit/delete leads, export CSVs, adjust user roles) and **Sales Agents** (create leads, edit assigned leads, view personal queue).
* **JWT Auth with Refresh Token Rotation**: Implements a secure dual-token strategy. Short-lived Access Tokens are stored in-memory, while long-lived Refresh Tokens are stored in secure `httpOnly` cookies. Features transparent Axios concurrent request queueing.
* **Advanced Query Builder**: Backend-powered compound filters supporting fuzzy text search (Name/Email regex), Source streams (Website/Instagram/Referral), Status channels (New/Contacted/Qualified/Lost), and paging offset limit metadata.
* **Modern SaaS Analytics**: Interactive Area, Pie, and Bar graphs powered by **Recharts**, illustrating monthly lead intake, conversion ratios, and proportional channel metrics.
* **Client-Side CSV Telemetry**: Allows admins to immediately download worksheets of filtered prospects.
* **Lightweight UI Elements**: Debounced search custom hook, fluid framer-motion entry transitions, custom skeleton loader cards, and a custom Zustand-powered Toast notification box.

---

## 🛠️ Tech Stack

### Backend (Server)
* **Node.js** & **Express.js** (TypeScript)
* **MongoDB** & **Mongoose ORM**
* **JWT (JsonWebToken)** & **Bcryptjs** (hashing)
* **Zod** (strict request validation middleware)
* **Helmet**, **CORS**, **Express Rate Limit** (security)
* **Morgan** & **dotenv** (telemetry)

### Frontend (Client)
* **React 18** (Vite + TypeScript)
* **TailwindCSS** (obsidian theme styles)
* **Zustand** (lightweight persistent state manager)
* **TanStack Query (React Query)** (caching, loading states, refetch hooks)
* **React Hook Form** + **Zod Resolvers**
* **Recharts** (SVG charts)
* **Framer Motion** (animations)
* **React CSV** & **Lucide React** (utilities)

---

## 📁 Scalable Directory Abstraction

```
Smart-Leads-Dashboard/
├── Client/                     # React Frontend Application
│   ├── src/
│   │   ├── components/         # Reusable UI (Pagination, Header, Sidebar, Toast)
│   │   ├── features/           # Feature folders (Auth, Leads, Analytics)
│   │   ├── hooks/              # Custom hooks (useDebounce, useDarkMode)
│   │   ├── layouts/            # Layout wraps (DashboardLayout, AuthLayout)
│   │   ├── pages/              # Routing pages (Dashboard, Leads, Analytics, Users, Settings)
│   │   ├── services/           # Axios instance & API wrappers
│   │   ├── store/              # Zustand global state stores (Auth, Toast)
│   │   ├── types/              # Type definitions
│   │   └── App.tsx             # Central route manager
│   ├── Dockerfile
│   └── nginx.conf              # Production SPA Nginx router
├── Server/                     # Node Express Backend Application
│   ├── src/
│   │   ├── config/             # DB setups
│   │   ├── controllers/        # Route logic handlers
│   │   ├── middlewares/        # Auth guards, global error interceptors, rate limiters
│   │   ├── models/             # Mongoose Schemas & Types
│   │   ├── routes/             # REST Route mappings
│   │   ├── test/               # Integration tests (Supertest + Jest)
│   │   ├── utils/              # Async handlers, custom AppErrors, Query builders
│   │   ├── validators/         # Zod Request schemas
│   │   ├── seed.ts             # Database Seeder script
│   │   └── index.ts            # Entrypoint listener
│   ├── Dockerfile
│   └── jest.config.ts
└── docker-compose.yml          # Container Orchestrator (Client + Server + Mongo)
```

---

## ⚡ Quick Start: Running with Docker Compose

To build and launch the entire multi-container architecture instantly (Node Backend + React Nginx Frontend + MongoDB Database):

1. **Clone and Navigate** into the workspace:
   ```bash
   cd Smart-Leads-Dashboard
   ```

2. **Launch Orchestration**:
   ```bash
   docker-compose up --build
   ```

3. **Database Seeding**:
   The containers will automatically link and communicate. To seed the database with initial users and leads inside Docker, run:
   ```bash
   docker-compose exec server npm run seed
   ```

4. **Access the Portals**:
   * **Frontend**: [http://localhost](http://localhost) (Nginx standard HTTP port 80)
   * **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)
   * **MongoDB**: `mongodb://localhost:27017`

---

## 🔧 Local Development Installation

### Prerequisites
* Node.js v18 or v20
* Local MongoDB instance running on `mongodb://localhost:27017`

### Step 1: Backend Setup
1. Open a terminal and navigate to the `Server` directory:
   ```bash
   cd Server
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Populate database seeds with demo accounts:
   ```bash
   npm run seed
   ```
4. Start the Express development server (runs hot-reloads on port 5000):
   ```bash
   npm run dev
   ```

### Step 2: Frontend Setup
1. Open a new terminal and navigate to the `Client` directory:
   ```bash
   cd Client
   ```
2. Install browser dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to [http://localhost:5173](http://localhost:5173).

---

## 🔑 Pre-seeded Demo Accounts

Use these accounts to evaluate role behaviors (passwords are pre-hashed using `bcryptjs`):

| Organization Role | Email Address | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Admin User** | `admin@smartleads.com` | `password123` | Full CRUD, Reassign Leads, Toggle Agent Roles, Download CSVs |
| **Sales Agent** | `sales@smartleads.com` | `password123` | View and edit assigned leads, create pipelines. Cannot delete, modify users, or export CSVs. |

---

## 📖 Centralized API Blueprint

All responses use a standardized JSON payload structure:
* **Success**: `{ success: true, message: "...", data: {}, meta: {} }`
* **Failure**: `{ success: false, message: "...", errors: [] }`

### 1. Authentication (`/api/auth`)
* `POST /register` -> Register a new agent.
* `POST /login` -> Validate credentials, return Access Token, set `httpOnly` Refresh Cookie.
* `POST /refresh` -> Verify cookie and issue rotated Access Tokens.
* `POST /logout` -> Clear Refresh Token cookie session.
* `GET /me` -> Fetch logged-in profile.

### 2. Leads Management (`/api/leads`)
* `GET /` -> Fetch paginated, filtered leads matching search criteria. Enforces Sales scoping.
* `GET /:id` -> Fetch a single lead (validates assigned scoping).
* `POST /` -> Log a new lead (defaults assignment to self if Sales).
* `PUT /:id` -> Update lead qualifiers (block Sales from reassigning leads).
* `DELETE /:id` -> Purge lead history (Admin Only).

### 3. Administrative Control (`/api/users`)
* `GET /` -> List all system users.
* `PUT /:id/role` -> Demote/Promote user between Sales and Admin roles (Admin Only).

---

## 🧪 Running Unit & Integration Tests

The project includes pre-configured **Supertest + Jest** integration test suites:

* **Backend Tests**: Navigate to the `Server` directory and run:
  ```bash
  npm run test
  ```
  *(Tests auth validators, register limits, mock user login rejections, and leads security blocks).*

* **Frontend Tests**: Navigate to the `Client` directory and run:
  ```bash
  npm run test
  ```
