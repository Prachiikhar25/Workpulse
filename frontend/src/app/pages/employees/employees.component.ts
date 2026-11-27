import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PortalApiService } from '../../core/services/portal-api.service';
import { Employee } from '../../models/portal.models';

@Component({
  selector: 'app-employees',
  imports: [FormsModule, RouterLink],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.css'
})
export class EmployeesComponent implements OnInit {
  private readonly api = inject(PortalApiService);

  employees: Employee[] = [];
  departments = ['All', 'Engineering', 'Product', 'QA', 'Design', 'Operations'];
  searchTerm = '';
  selectedDepartment = 'All';
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.fetchEmployees();
  }

  fetchEmployees(): void {
    this.loading = true;
    this.errorMessage = '';
    this.api.getEmployees(this.searchTerm, this.selectedDepartment).subscribe({
      next: (list) => {
        this.employees = list;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.status === 0
          ? 'Unable to connect to .NET Web API (http://localhost:5000).'
          : (err.error?.message || 'Failed to load employees.');
      }
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedDepartment = 'All';
    this.fetchEmployees();
  }
}
