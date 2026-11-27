import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortalApiService } from '../../core/services/portal-api.service';
import { AuthService } from '../../core/services/auth.service';
import { DashboardSummary, TaskStatus } from '../../models/portal.models';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, AsyncPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(PortalApiService);
  private readonly auth = inject(AuthService);

  readonly currentUser$ = this.auth.currentUser$;
  summary: DashboardSummary | null = null;
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';
    this.api.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.status === 0
          ? 'Unable to connect to .NET Web API (http://localhost:5000).'
          : (err.error?.message || 'Failed to load dashboard data.');
      }
    });
  }

  getStatusClass(status: TaskStatus): string {
    if (status === 'Completed') return 'badge-completed';
    if (status === 'In Progress') return 'badge-progress';
    return 'badge-pending';
  }

  getDeptPercent(count: number): number {
    if (!this.summary || this.summary.totalEmployees === 0) return 0;
    return Math.round((count / this.summary.totalEmployees) * 100);
  }
}
