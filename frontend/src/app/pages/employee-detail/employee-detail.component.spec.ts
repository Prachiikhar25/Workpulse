import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { EmployeeDetailComponent } from './employee-detail.component';
import { PortalApiService } from '../../core/services/portal-api.service';
import { EmployeeDetailResponse } from '../../models/portal.models';

describe('EmployeeDetailComponent', () => {
  it('should revert status select and show an error message when status save fails', () => {
    const mockDetail: EmployeeDetailResponse = {
      employee: {
        id: 1, name: 'Aarav Mehta', role: 'Senior .NET Developer', department: 'Engineering',
        email: 'aarav@company.com', phone: '+91 98765 41001', location: 'Bengaluru',
        avatarInitials: 'AM', status: 'Active'
      },
      tasks: [
        {
          id: 10, employeeId: 1, employeeName: 'Aarav Mehta',
          title: 'Build API', description: '', priority: 'High',
          status: 'Completed', dueDate: '2026-12-01'
        }
      ],
      completedCount: 1,
      pendingCount: 0,
      inProgressCount: 0
    };

    const apiSpy = jasmine.createSpyObj<PortalApiService>('PortalApiService', ['getEmployeeDetail', 'updateTaskStatus']);
    apiSpy.getEmployeeDetail.and.returnValue(of(mockDetail));
    apiSpy.updateTaskStatus.and.returnValue(throwError(() => ({ status: 503, error: { message: 'Service unavailable' } })));

    TestBed.configureTestingModule({
      imports: [EmployeeDetailComponent],
      providers: [
        provideRouter([]),
        { provide: PortalApiService, useValue: apiSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } }
      ]
    });

    const fixture = TestBed.createComponent(EmployeeDetailComponent);
    fixture.detectChanges();

    const selectEl = fixture.nativeElement.querySelector('select#status-10') as HTMLSelectElement;
    selectEl.value = 'Pending';
    selectEl.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(selectEl.value).toBe('Completed');
    expect(fixture.componentInstance.detail?.tasks[0].status).toBe('Completed');
    expect(fixture.componentInstance.statusError).toContain('Service unavailable');
  });
});
