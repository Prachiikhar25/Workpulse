import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateTaskRequest,
  DashboardSummary,
  Employee,
  EmployeeDetailResponse,
  TaskItem,
  TaskStatus
} from '../../models/portal.models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PortalApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard`);
  }

  getEmployees(search?: string, department?: string): Observable<Employee[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    if (department && department !== 'All') {
      params = params.set('department', department);
    }
    return this.http.get<Employee[]>(`${this.baseUrl}/employees`, { params });
  }

  getEmployeeDetail(id: number): Observable<EmployeeDetailResponse> {
    return this.http.get<EmployeeDetailResponse>(`${this.baseUrl}/employees/${id}`);
  }

  createTask(payload: CreateTaskRequest): Observable<TaskItem> {
    return this.http.post<TaskItem>(`${this.baseUrl}/tasks`, payload);
  }

  updateTaskStatus(taskId: number, status: TaskStatus): Observable<TaskItem> {
    return this.http.patch<TaskItem>(`${this.baseUrl}/tasks/${taskId}/status`, { status });
  }
}
