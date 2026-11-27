# WorkPulse — Frontend & Backend Architecture

## 1. High-Level System Architecture

```text
+--------------------------------------------------+        HTTP / JSON + Bearer Token        +--------------------------------------------------+
|          ANGULAR 19 FRONTEND (Client)            |  <=====================================>  |          .NET 9 WEB API (Backend)                |
|             http://localhost:4200                |     GET / POST / PATCH (CORS Enabled)     |             http://localhost:5000                |
+--------------------------------------------------+                                           +--------------------------------------------------+
|                                                  |                                           |                                                  |
|  [Pages / UI Components]                         |                                           |  [API Controllers]                               |
|   ├── LoginComponent (/login)                    |                                           |   ├── AuthController (/api/auth/login)           |
|   ├── DashboardComponent (/dashboard)            |                                           |   ├── DashboardController (/api/dashboard)       |
|   ├── EmployeesComponent (/employees)            |                                           |   ├── EmployeesController (/api/employees)       |
|   └── EmployeeDetailComponent (/employees/:id)   |                                           |   └── TasksController (/api/tasks)               |
|                                                  |                                           |                                                  |
|  [Shared UI]                                     |                                           |  [Security Filter]                               |
|   └── NavbarComponent (Top Nav + Logout)         |                                           |   └── [RequireToken] Attribute (Bearer Check)    |
|                                                  |                                           |                                                  |
|  [Core Layer]                                    |                                           |  [Services & Business Logic (Singleton DI)]      |
|   ├── authGuard (Route Protection)               |                                           |   ├── AuthService (Verify Creds + HMAC Token)    |
|   ├── authInterceptor (Attach Token + 401 Catch) |                                           |   └── PortalDataService (In-Memory Store + Lock) |
|   ├── AuthService (Login / Logout / State)       |                                           |                                                  |
|   └── PortalApiService (HttpClient Calls)        |                                           |  [Models / DTOs]                                 |
|                                                  |                                           |   └── AuthModels, Employee, TaskItem,            |
|  [Models]                                        |                                           |       DashboardSummary                           |
|   └── portal.models.ts (TypeScript Interfaces)   |                                           |                                                  |
+--------------------------------------------------+                                           +--------------------------------------------------+
```

---

## 2. Frontend Architecture (Angular 19 — Standalone)

**Root Path:** `EmployeeTaskPortal/frontend/src/app/`

### A. Folder Structure & Responsibilities
```text
src/app/
├── app.config.ts                      # Registers Router + HttpClient with authInterceptor
├── app.routes.ts                      # Maps URLs to Components & attaches authGuard
├── app.component.ts / .html / .css    # App shell (<app-navbar /> + <router-outlet />)
│
├── models/
│   └── portal.models.ts               # TypeScript interfaces matching .NET DTOs
│
├── core/                              # App-wide services, guards & interceptors
│   ├── guards/
│   │   └── auth.guard.ts              # Redirects unauthenticated users to /login
│   ├── interceptors/
│   │   └── auth.interceptor.ts        # Attaches Bearer token & handles 401 logout
│   └── services/
│       ├── auth.service.ts            # Login/Logout, localStorage token, currentUser$
│       └── portal-api.service.ts      # All REST API calls (Dashboard, Employees, Tasks)
│
├── shared/
│   └── navbar/                        # Top navigation bar (shown only when logged in)
│
└── pages/                             # Feature screens
    ├── login/                         # Login form + quick demo credential buttons
    ├── dashboard/                     # KPI cards, Department bars, Recent Tasks table
    ├── employees/                     # Search + Department filter + Employee cards
    └── employee-detail/               # Profile header, Task status update & Add Task form
```

### B. Frontend Request Lifecycle
1. **Route Navigation:** `app.routes.ts` invokes `authGuard` before loading `/dashboard`, `/employees`, or `/employees/:id`.
2. **State & Auth:** `AuthService` stores `portal_auth_token` and `portal_auth_user` in `localStorage` and exposes `currentUser$` (`BehaviorSubject`).
3. **API Communication:** Page components call `PortalApiService` → Angular `HttpClient` triggers `authInterceptor` → attaches `Authorization: Bearer <token>` → sends request to `http://localhost:5000/api/...`.
4. **Error Handling:** If the backend returns `401 Unauthorized`, `authInterceptor` automatically calls `authService.logout()`. Components display loading spinners and retryable error alerts if the API is unreachable.

---

## 3. Backend Architecture (.NET 9 Web API)

**Root Path:** `EmployeeTaskPortal/backend/`

### A. Folder Structure & Responsibilities
```text
backend/
├── Program.cs                         # Configures Controllers, CORS, OpenAPI, Singleton DI
├── Properties/launchSettings.json     # Runs HTTP server on http://localhost:5000
│
├── Models/                            # Data Contracts (C# Classes & Records)
│   ├── AuthModels.cs                  # LoginRequest, UserInfo, LoginResponse
│   ├── Employee.cs                    # Employee, EmployeeDetailResponse
│   ├── TaskItem.cs                    # TaskItem, CreateTaskRequest, UpdateTaskStatusRequest
│   └── DashboardSummary.cs            # DepartmentCount, DashboardSummary
│
├── Filters/
│   └── RequireTokenAttribute.cs       # ActionFilterAttribute validating Bearer token
│
├── Services/                          # Business Logic & In-Memory Persistence
│   ├── AuthService.cs                 # Validates demo users & signs/verifies HS256 tokens
│   └── PortalDataService.cs           # Thread-safe in-memory data (8 employees, 12 tasks)
│
└── Controllers/                       # REST API Endpoints
    ├── AuthController.cs              # POST /api/auth/login (Public)
    ├── DashboardController.cs         # GET  /api/dashboard (Protected)
    ├── EmployeesController.cs         # GET  /api/employees, GET /api/employees/{id} (Protected)
    └── TasksController.cs             # POST /api/tasks, PATCH /api/tasks/{id}/status (Protected)
```

### B. Backend Request Pipeline
1. **CORS Middleware (`Program.cs`):** Permits requests from `http://localhost:4200` and `http://127.0.0.1:4200`.
2. **Action Filter (`[RequireToken]`):** Applied on `DashboardController`, `EmployeesController`, and `TasksController`. Extracts `Authorization: Bearer <token>` and validates its HMAC-SHA256 signature via `AuthService.ValidateToken()`.
3. **Controller → Service:** Controllers stay thin; they delegate data fetching, filtering, and task updates to `PortalDataService` (registered as `Singleton` so updates persist during the running session).

---

## 4. API Contract Summary

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/` | Public | API health & endpoint list |
| `POST` | `/api/auth/login` | Public | Verify email/password & return JWT-style token |
| `GET` | `/api/dashboard` | Bearer | Return KPIs, recent tasks & department counts |
| `GET` | `/api/employees` | Bearer | List employees (optional `search` & `department` query params) |
| `GET` | `/api/employees/{id}` | Bearer | Return employee profile, tasks & task counts |
| `POST` | `/api/tasks` | Bearer | Assign a new task to an employee |
| `PATCH` | `/api/tasks/{id}/status` | Bearer | Update task status (`Pending`, `In Progress`, `Completed`) |
