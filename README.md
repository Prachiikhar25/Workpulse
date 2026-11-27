# WorkPulse — Employee & Task Management Portal (Demo)

A clean full-stack demo application built with **Angular 19** (Frontend) and **.NET 9 Web API** (Backend).

---

## 1. Problem Statement
Teams and managers often track employee details and assigned tasks across scattered spreadsheets or chat messages. **WorkPulse** solves this with a centralized portal where an authenticated manager can:
- Securely log in and view live team KPIs on a Dashboard.
- Browse, search, and filter the Employee Directory by department.
- Open any employee's profile to inspect assigned tasks, update task progress (`Pending` → `In Progress` → `Completed`), and assign new tasks.

---

## 2. Assumptions Made for 1-Day Demo
1. **Authentication:** Uses demo credentials (`admin@company.com` / `Admin@123` or `manager@company.com` / `Manager@123`) verified by `.NET AuthService`, which issues an HMAC-SHA256 signed JWT-format token.
2. **Data Persistence:** Uses a thread-safe **In-Memory Store** (`PortalDataService` registered as `Singleton`) with 8 sample employees and 12 sample tasks so there is **zero database setup** required on any machine. *(In production, this service can be replaced with Entity Framework Core + SQL Server without changing the controllers or Angular UI.)*
3. **CORS Policy:** Backend explicitly allows `http://localhost:4200` so the Angular dev server can communicate with `http://localhost:5000`.

---

## 3. How to Run Locally

### Terminal 1 — Start .NET 9 Web API (`http://localhost:5000`)
```bash
cd EmployeeTaskPortal/backend
dotnet run
```
You can verify the API is running by opening `http://localhost:5000` in your browser.

### Terminal 2 — Start Angular Frontend (`http://localhost:4200`)
```bash
cd EmployeeTaskPortal/frontend
npm install   # Only needed the first time on a new laptop
npm start
```
Then open `http://localhost:4200` in your browser and click **Use Admin Login** → **Sign In**.

---

## 4. End-to-End Application Workflow

1. **Login Screen (`/login`)**
   - User submits email & password → `AuthService.login()` sends `POST /api/auth/login`.
   - Backend `AuthController` → `AuthService.Authenticate()` verifies credentials and returns `{ token, user }`.
   - Angular saves the token in `localStorage` and navigates to `/dashboard`.
2. **Route Protection (`authGuard`)**
   - All internal routes (`/dashboard`, `/employees`, `/employees/:id`) are protected by `authGuard`.
   - Unauthenticated users are automatically redirected to `/login`.
3. **Automatic Token Attachment (`authInterceptor`)**
   - Every outgoing HTTP request from Angular passes through `authInterceptor`, which attaches `Authorization: Bearer <token>`.
   - On the backend, `[RequireToken]` filter validates the token before executing the controller action.
4. **Dashboard (`/dashboard`)**
   - Calls `GET /api/dashboard` to fetch KPI totals, completion rate, department headcount breakdown, and recent tasks.
5. **Employee Directory (`/employees`)**
   - Calls `GET /api/employees?search=...&department=...` to fetch filtered employees from the API.
6. **Employee Detail & Task Management (`/employees/:id`)**
   - Calls `GET /api/employees/{id}` to load employee profile and assigned tasks.
   - Updating a task dropdown triggers `PATCH /api/tasks/{id}/status`.
   - Submitting the **Assign New Task** form triggers `POST /api/tasks` and refreshes the list & KPIs.

---

## 5. Folder Structure
```text
EmployeeTaskPortal/
├── backend/
│   ├── Controllers/        # AuthController, DashboardController, EmployeesController, TasksController
│   ├── Filters/            # RequireTokenAttribute (Bearer token validation)
│   ├── Models/             # AuthModels, Employee, TaskItem, DashboardSummary
│   ├── Services/           # AuthService, PortalDataService (in-memory store)
│   └── Program.cs          # CORS, DI registration, OpenAPI, endpoint mapping
└── frontend/
    └── src/app/
        ├── core/
        │   ├── guards/       # auth.guard.ts
        │   ├── interceptors/ # auth.interceptor.ts
        │   └── services/     # auth.service.ts, portal-api.service.ts
        ├── models/           # portal.models.ts
        ├── pages/            # login, dashboard, employees, employee-detail
        └── shared/           # navbar component
```
