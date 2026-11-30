import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import {
  CreateTaskRequest,
  DashboardSummary,
  Employee,
  EmployeeDetailResponse,
  LoginRequest,
  TaskItem,
  TaskStatus,
  UserInfo
} from '../../models/portal.models';

const DEMO_TASKS_STORAGE_KEY = 'workpulse_hosted_demo_tasks';

const DEMO_USERS: Record<string, { password: string; user: UserInfo }> = {
  'admin@company.com': {
    password: 'Admin@123',
    user: { name: 'Priya Sharma', email: 'admin@company.com', role: 'Engineering Manager' }
  },
  'manager@company.com': {
    password: 'Manager@123',
    user: { name: 'Rahul Verma', email: 'manager@company.com', role: 'Project Lead' }
  }
};

const SEED_EMPLOYEES: Employee[] = [
  {
    id: 1, name: 'Aarav Mehta', role: 'Senior .NET Developer', department: 'Engineering',
    email: 'aarav.mehta@company.com', phone: '+91 98765 41001', location: 'Bengaluru',
    avatarInitials: 'AM', status: 'Active'
  },
  {
    id: 2, name: 'Sneha Iyer', role: 'Frontend Angular Lead', department: 'Engineering',
    email: 'sneha.iyer@company.com', phone: '+91 98765 41002', location: 'Pune',
    avatarInitials: 'SI', status: 'Active'
  },
  {
    id: 3, name: 'Rohan Kulkarni', role: 'Product Manager', department: 'Product',
    email: 'rohan.k@company.com', phone: '+91 98765 41003', location: 'Mumbai',
    avatarInitials: 'RK', status: 'Active'
  },
  {
    id: 4, name: 'Ananya Nair', role: 'QA Automation Engineer', department: 'QA',
    email: 'ananya.nair@company.com', phone: '+91 98765 41004', location: 'Hyderabad',
    avatarInitials: 'AN', status: 'Active'
  },
  {
    id: 5, name: 'Vikram Joshi', role: 'UI/UX Designer', department: 'Design',
    email: 'vikram.joshi@company.com', phone: '+91 98765 41005', location: 'Bengaluru',
    avatarInitials: 'VJ', status: 'Active'
  },
  {
    id: 6, name: 'Meera Deshmukh', role: 'DevOps Engineer', department: 'Operations',
    email: 'meera.d@company.com', phone: '+91 98765 41006', location: 'Pune',
    avatarInitials: 'MD', status: 'On Leave'
  },
  {
    id: 7, name: 'Kabir Kapoor', role: 'Full Stack Developer', department: 'Engineering',
    email: 'kabir.kapoor@company.com', phone: '+91 98765 41007', location: 'Gurugram',
    avatarInitials: 'KK', status: 'Active'
  },
  {
    id: 8, name: 'Divya Reddy', role: 'Business Analyst', department: 'Product',
    email: 'divya.reddy@company.com', phone: '+91 98765 41008', location: 'Hyderabad',
    avatarInitials: 'DR', status: 'Active'
  }
];

const SEED_TASKS: TaskItem[] = [
  {
    id: 1, employeeId: 1, employeeName: 'Aarav Mehta',
    title: 'Build Employee REST API Endpoints',
    description: 'Create GET endpoints with search and department filtering in .NET 9 Web API.',
    priority: 'High', status: 'Completed', dueDate: '2026-11-25'
  },
  {
    id: 2, employeeId: 1, employeeName: 'Aarav Mehta',
    title: 'Implement Token Validation Filter',
    description: 'Add HMAC token check on protected API routes.',
    priority: 'High', status: 'In Progress', dueDate: '2026-11-28'
  },
  {
    id: 3, employeeId: 2, employeeName: 'Sneha Iyer',
    title: 'Design Angular Login & Auth Guard',
    description: 'Connect login form with backend API and protect internal routes.',
    priority: 'High', status: 'Completed', dueDate: '2026-11-26'
  },
  {
    id: 4, employeeId: 2, employeeName: 'Sneha Iyer',
    title: 'Employee Directory Table & Search',
    description: 'Display employee directory cards/table with instant search and department dropdown.',
    priority: 'Medium', status: 'In Progress', dueDate: '2026-11-29'
  },
  {
    id: 5, employeeId: 3, employeeName: 'Rohan Kulkarni',
    title: 'Finalize Q4 Sprint Roadmap',
    description: 'Align engineering and QA milestones for upcoming release.',
    priority: 'Medium', status: 'Completed', dueDate: '2026-11-24'
  },
  {
    id: 6, employeeId: 3, employeeName: 'Rohan Kulkarni',
    title: 'Stakeholder Demo Review Deck',
    description: 'Prepare executive walkthrough for portal v1.',
    priority: 'Low', status: 'Pending', dueDate: '2026-12-02'
  },
  {
    id: 7, employeeId: 4, employeeName: 'Ananya Nair',
    title: 'Write API Smoke Test Cases',
    description: 'Verify status codes for Login, Employees, and Tasks APIs.',
    priority: 'High', status: 'Completed', dueDate: '2026-11-26'
  },
  {
    id: 8, employeeId: 4, employeeName: 'Ananya Nair',
    title: 'Cross-Browser UI Testing',
    description: 'Validate Angular views on Chrome and Edge.',
    priority: 'Medium', status: 'Pending', dueDate: '2026-12-01'
  },
  {
    id: 9, employeeId: 5, employeeName: 'Vikram Joshi',
    title: 'Dashboard KPI Card Layout',
    description: 'Create clean spacing and status badge color hierarchy.',
    priority: 'Medium', status: 'Completed', dueDate: '2026-11-25'
  },
  {
    id: 10, employeeId: 6, employeeName: 'Meera Deshmukh',
    title: 'Configure CI/CD Build Pipeline',
    description: 'Automate dotnet build and ng build checks on push.',
    priority: 'High', status: 'Pending', dueDate: '2026-12-03'
  },
  {
    id: 11, employeeId: 7, employeeName: 'Kabir Kapoor',
    title: 'Integrate HTTP Auth Interceptor',
    description: 'Automatically attach Bearer token on outgoing Angular HTTP calls.',
    priority: 'High', status: 'In Progress', dueDate: '2026-11-28'
  },
  {
    id: 12, employeeId: 8, employeeName: 'Divya Reddy',
    title: 'Document Functional Requirements',
    description: 'Capture user stories and acceptance criteria for task workflows.',
    priority: 'Low', status: 'Completed', dueDate: '2026-11-23'
  }
];

function isLocalhost(): boolean {
  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  return host === 'localhost' || host === '127.0.0.1';
}

function loadTasks(): TaskItem[] {
  try {
    const raw = localStorage.getItem(DEMO_TASKS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as TaskItem[];
    }
  } catch {
    // Fallback to seed tasks if storage is unavailable
  }
  return SEED_TASKS.map((t) => ({ ...t }));
}

function saveTasks(tasks: TaskItem[]): void {
  try {
    localStorage.setItem(DEMO_TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function jsonError(status: number, message: string, url: string) {
  return throwError(() => new HttpErrorResponse({ status, error: { message }, url })).pipe(delay(100));
}

function jsonOk<T>(body: T, status = 200) {
  return of(new HttpResponse({ status, body })).pipe(delay(120));
}

export const demoBackendInterceptor: HttpInterceptorFn = (req, next) => {
  // Always hit the real .NET 9 Web API when running locally.
  if (isLocalhost() || !req.url.includes('/api/')) {
    return next(req);
  }

  const path = req.url.replace(/^https?:\/\/[^/]+/, '');

  // POST /api/auth/login
  if (req.method === 'POST' && path.startsWith('/api/auth/login')) {
    const body = req.body as LoginRequest;
    const email = (body?.email || '').trim().toLowerCase();
    const account = DEMO_USERS[email];
    if (!account || account.password !== body?.password) {
      return jsonError(401, 'Invalid email or password.', req.url);
    }
    const token = `demo.${btoa(email)}.hosted`;
    return jsonOk({ token, user: account.user });
  }

  // Protected routes require Authorization header
  const auth = req.headers.get('Authorization');
  if (!auth || !auth.startsWith('Bearer ')) {
    return jsonError(401, 'Missing Authorization Bearer token.', req.url);
  }

  const tasks = loadTasks();

  // GET /api/dashboard
  if (req.method === 'GET' && path === '/api/dashboard') {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
    const pendingTasks = tasks.filter((t) => t.status === 'Pending').length;
    const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks * 100) / totalTasks);

    const deptCounts = new Map<string, number>();
    for (const emp of SEED_EMPLOYEES) {
      deptCounts.set(emp.department, (deptCounts.get(emp.department) || 0) + 1);
    }

    const summary: DashboardSummary = {
      totalEmployees: SEED_EMPLOYEES.length,
      activeEmployees: SEED_EMPLOYEES.filter((e) => e.status === 'Active').length,
      totalTasks,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      completionRate,
      recentTasks: [...tasks].sort((a, b) => b.id - a.id).slice(0, 5),
      departmentBreakdown: Array.from(deptCounts.entries())
        .map(([department, count]) => ({ department, count }))
        .sort((a, b) => b.count - a.count)
    };
    return jsonOk(summary);
  }

  // GET /api/employees/{id}
  const detailMatch = path.match(/^\/api\/employees\/(\d+)$/);
  if (req.method === 'GET' && detailMatch) {
    const id = Number(detailMatch[1]);
    const employee = SEED_EMPLOYEES.find((e) => e.id === id);
    if (!employee) {
      return jsonError(404, `Employee with ID ${id} was not found.`, req.url);
    }
    const empTasks = tasks.filter((t) => t.employeeId === id).sort((a, b) => b.id - a.id);
    const detail: EmployeeDetailResponse = {
      employee,
      tasks: empTasks,
      completedCount: empTasks.filter((t) => t.status === 'Completed').length,
      pendingCount: empTasks.filter((t) => t.status === 'Pending').length,
      inProgressCount: empTasks.filter((t) => t.status === 'In Progress').length
    };
    return jsonOk(detail);
  }

  // GET /api/employees
  if (req.method === 'GET' && path.startsWith('/api/employees')) {
    const search = (req.params.get('search') || '').trim().toLowerCase();
    const department = (req.params.get('department') || '').trim();

    let result = [...SEED_EMPLOYEES];
    if (department && department.toLowerCase() !== 'all') {
      result = result.filter((e) => e.department.toLowerCase() === department.toLowerCase());
    }
    if (search) {
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(search) ||
          e.role.toLowerCase().includes(search) ||
          e.email.toLowerCase().includes(search) ||
          e.location.toLowerCase().includes(search)
      );
    }
    return jsonOk(result);
  }

  // POST /api/tasks
  if (req.method === 'POST' && path === '/api/tasks') {
    const payload = req.body as CreateTaskRequest;
    const employee = SEED_EMPLOYEES.find((e) => e.id === payload?.employeeId);
    if (!employee || !payload?.title?.trim()) {
      return jsonError(400, 'Valid EmployeeId and Task Title are required.', req.url);
    }
    if (payload.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(payload.dueDate.trim())) {
      return jsonError(400, 'DueDate must be a valid date in YYYY-MM-DD format.', req.url);
    }

    const nextId = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
    const newTask: TaskItem = {
      id: nextId,
      employeeId: employee.id,
      employeeName: employee.name,
      title: payload.title.trim(),
      description: payload.description?.trim() || '',
      priority: payload.priority || 'Medium',
      status: 'Pending',
      dueDate: payload.dueDate?.trim() || new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)
    };
    tasks.push(newTask);
    saveTasks(tasks);
    return jsonOk(newTask, 201);
  }

  // PATCH /api/tasks/{id}/status
  const statusMatch = path.match(/^\/api\/tasks\/(\d+)\/status$/);
  if (req.method === 'PATCH' && statusMatch) {
    const taskId = Number(statusMatch[1]);
    const body = req.body as { status: TaskStatus };
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !['Pending', 'In Progress', 'Completed'].includes(body?.status)) {
      return jsonError(400, 'Task not found or invalid status.', req.url);
    }
    task.status = body.status;
    saveTasks(tasks);
    return jsonOk(task);
  }

  return next(req);
};
