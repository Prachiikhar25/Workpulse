import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, catchError, of, switchMap, tap } from 'rxjs';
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly filterTrigger$ = new Subject<{ search: string; department: string }>();

  employees: Employee[] = [];
  departments = ['All', 'Engineering', 'Product', 'QA', 'Design', 'Operations'];
  searchTerm = '';
  selectedDepartment = 'All';
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.filterTrigger$
      .pipe(
        tap(() => {
          this.loading = true;
          this.errorMessage = '';
        }),
        switchMap(({ search, department }) =>
          this.api.getEmployees(search, department).pipe(
            catchError((err) => {
              this.errorMessage = err.status === 0
                ? 'Unable to connect to the backend service.'
                : (err.error?.message || 'Failed to load employees.');
              return of<Employee[] | null>(null);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((list) => {
        this.loading = false;
        if (list !== null) {
          this.employees = list;
        }
      });

    this.fetchEmployees();
  }

  fetchEmployees(): void {
    this.filterTrigger$.next({
      search: this.searchTerm,
      department: this.selectedDepartment
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedDepartment = 'All';
    this.fetchEmployees();
  }
}
