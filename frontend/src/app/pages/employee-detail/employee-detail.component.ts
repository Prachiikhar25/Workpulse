import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PortalApiService } from '../../core/services/portal-api.service';
import { EmployeeDetailResponse, TaskItem, TaskPriority, TaskStatus } from '../../models/portal.models';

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

  // Status update & creation feedback
  statusFeedback = '';
  statusError = '';
  taskFormSuccess = '';

  // New Task form fields
  newTitle = '';
  newDescription = '';
  newPriority: TaskPriority = 'Medium';
  newDueDate = this.getDefaultDueDate();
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
          ? 'Unable to connect to the backend service.'
          : (err.error?.message || 'Employee details could not be loaded.');
      }
    });
  }

  onStatusChange(task: TaskItem, nextStatus: TaskStatus, selectEl?: HTMLSelectElement): void {
    const previousStatus = task.status;
    if (nextStatus === previousStatus) {
      return;
    }

    this.updatingTaskId = task.id;
    this.statusFeedback = '';
    this.statusError = '';

    this.api.updateTaskStatus(task.id, nextStatus).subscribe({
      next: () => {
        this.updatingTaskId = null;
        this.statusFeedback = `Updated "${task.title}" to ${nextStatus}.`;
        this.loadDetail();
      },
      error: (err) => {
        this.updatingTaskId = null;
        task.status = previousStatus;
        if (selectEl) {
          selectEl.value = previousStatus;
        }
        this.statusError = err.error?.message || `Could not save status for "${task.title}". Reverted to ${previousStatus}.`;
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
    this.taskFormSuccess = '';

    this.api.createTask({
      employeeId: this.employeeId,
      title: this.newTitle,
      description: this.newDescription,
      priority: this.newPriority,
      dueDate: this.newDueDate
    }).subscribe({
      next: (created) => {
        this.creatingTask = false;
        this.newTitle = '';
        this.newDescription = '';
        this.newPriority = 'Medium';
        this.newDueDate = this.getDefaultDueDate();
        this.taskFormSuccess = `Assigned "${created.title}" successfully.`;
        this.loadDetail();
      },
      error: (err) => {
        this.creatingTask = false;
        this.taskFormError = err.error?.message || 'Could not create task.';
      }
    });
  }

  scrollToAssignForm(): void {
    document.getElementById('assign-task-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  getStatusClass(status: TaskStatus): string {
    if (status === 'Completed') return 'badge-completed';
    if (status === 'In Progress') return 'badge-progress';
    return 'badge-pending';
  }

  private getDefaultDueDate(): string {
    const target = new Date();
    target.setDate(target.getDate() + 5);
    return target.toISOString().slice(0, 10);
  }
}
