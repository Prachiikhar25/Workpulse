export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserInfo {
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  token: string;
  user: UserInfo;
}

export interface Employee {
  id: number;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  location: string;
  avatarInitials: string;
  status: string;
}

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskItem {
  id: number;
  employeeId: number;
  employeeName: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
}

export interface EmployeeDetailResponse {
  employee: Employee;
  tasks: TaskItem[];
  completedCount: number;
  pendingCount: number;
  inProgressCount: number;
}

export interface CreateTaskRequest {
  employeeId: number;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
}

export interface DepartmentCount {
  department: string;
  count: number;
}

export interface DashboardSummary {
  totalEmployees: number;
  activeEmployees: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  completionRate: number;
  recentTasks: TaskItem[];
  departmentBreakdown: DepartmentCount[];
}
