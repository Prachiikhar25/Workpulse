import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { EmployeesComponent } from './employees.component';
import { PortalApiService } from '../../core/services/portal-api.service';
import { Employee } from '../../models/portal.models';

describe('EmployeesComponent', () => {
  it('should ignore stale responses when filters change rapidly', () => {
    const first$ = new Subject<Employee[]>();
    const second$ = new Subject<Employee[]>();
    let callCount = 0;

    const apiSpy = jasmine.createSpyObj<PortalApiService>('PortalApiService', ['getEmployees']);
    apiSpy.getEmployees.and.callFake(() => {
      callCount++;
      return callCount === 1 ? first$.asObservable() : second$.asObservable();
    });

    TestBed.configureTestingModule({
      imports: [EmployeesComponent],
      providers: [
        provideRouter([]),
        { provide: PortalApiService, useValue: apiSpy }
      ]
    });

    const fixture = TestBed.createComponent(EmployeesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges(); // Triggers call 1 (All)

    component.selectedDepartment = 'Design';
    component.fetchEmployees(); // Triggers call 2 (Design)

    // Latest request (Design) completes first
    second$.next([
      {
        id: 5, name: 'Vikram Joshi', role: 'UI/UX Designer', department: 'Design',
        email: 'vikram@company.com', phone: '123', location: 'Bengaluru',
        avatarInitials: 'VJ', status: 'Active'
      }
    ]);
    second$.complete();

    // Stale first request arrives late
    first$.next([
      {
        id: 1, name: 'Aarav Mehta', role: 'Senior .NET Developer', department: 'Engineering',
        email: 'aarav@company.com', phone: '456', location: 'Bengaluru',
        avatarInitials: 'AM', status: 'Active'
      }
    ]);
    first$.complete();

    expect(component.employees.length).toBe(1);
    expect(component.employees[0].department).toBe('Design');
  });
});
