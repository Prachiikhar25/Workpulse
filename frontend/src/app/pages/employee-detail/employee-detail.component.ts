import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PortalApiService } from '../../core/services/portal-api.service';
import { EmployeeDetailResponse, TaskPriority, TaskStatus } from '../../models/portal.models';

@Component({
  selector: 'app-employee-detail',
  imports: [FormsModule, RouterLink],
  templateUrl: './employee-detail.component.html',
  styleUrl: './employee-detail.component.css'
})
export class EmployeeDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(PortalApiService);

  detail: EmployeeDetailResponse | null = null;
  loading = true;
  errorMessage = '';

  // New Task form fields
  newTitle = '';
  newDescription = '';
  newPriority: TaskPriority = 'Medium';
  newDueDate = '2026-12-05';
  creatingTask = false;
  taskFormError = '';
  updatingTaskId: number | null = null;

  private employeeId = 0;

  ngOnInit(): void {
    this.employeeId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetail();
  }

  loadDetail(): void {
    this.loading = true;
    this.errorMessage = '';
    this.api.getEmployeeDetail(this.employeeId).subscribe({
      next: (data) => {
        this.detail = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.status === 0
          ? 'Unable to connect to .NET Web API (http://localhost:5000).'
          : (err.error?.message || 'Employee details could not be loaded.');
      }
    });
  }

  onStatusChange(taskId: number, status: TaskStatus): void {
    this.updatingTaskId = taskId;
    this.api.updateTaskStatus(taskId, status).subscribe({
      next: () => {
        this.updatingTaskId = null;
        this.loadDetail();
      },
      error: () => {
        this.updatingTaskId = null;
      }
    });
  }

  addTask(): void {
    if (!this.newTitle.trim()) {
      this.taskFormError = 'Task title is required.';
      return;
    }

    this.creatingTask = true;
    this.taskFormError = '';

    this.api.createTask({
      employeeId: this.employeeId,
      title: this.newTitle,
      description: this.newDescription,
      priority: this.newPriority,
      dueDate: this.newDueDate
    }).subscribe({
      next: () => {
        this.creatingTask = false;
        this.newTitle = '';
        this.newDescription = '';
        this.newPriority = 'Medium';
        this.loadDetail();
      },
      error: (err) => {
        this.creatingTask = false;
        this.taskFormError = err.error?.message || 'Could not create task.';
      }
    });
  }

  getStatusClass(status: TaskStatus): string {
    if (status === 'Completed') return 'badge-completed';
    if (status === 'In Progress') return 'badge-progress';
    return 'badge-pending';
  }
}
