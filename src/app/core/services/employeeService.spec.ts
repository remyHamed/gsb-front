import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EmployeeService } from './employeeService';
import { environment } from '../../../environments/environment';
import { CreateEmployeeDto, Employee, UpdateEmployeeDto } from '../models/employee.model';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/api/employees`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EmployeeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all employees via GET', () => {
    const mockEmployees: Employee[] = [
      {
        id: 'emp-uuid-1',
        firstName: 'Alice',
        lastName: 'Martin',
        dateAnciennete: '2024-01-15',
        weeklyHours: 35,
        isActive: true,
        skills: ['cuisine'],
        availableSlots: {},
        datesExclues: [],
        accountId: 'acc-uuid-1',
      },
    ];

    service.getAll().subscribe((employees) => {
      expect(employees).toEqual(mockEmployees);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockEmployees);
  });

  it('should create an employee via POST', () => {
    const dto: CreateEmployeeDto = {
      firstName: 'Bob',
      lastName: 'Dupont',
      dateAnciennete: '2025-03-01',
      weeklyHours: 39,
      accountId: 'acc-uuid-2',
      skills: ['service'],
    };

    service.create(dto).subscribe((created) => {
      expect(created.id).toBe('emp-uuid-2');
      expect(created.firstName).toBe('Bob');
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush({
      id: 'emp-uuid-2',
      isActive: true,
      availableSlots: {},
      datesExclues: [],
      skills: ['service'],
      ...dto,
    });
  });

  it('should update an employee via PUT', () => {
    const dto: UpdateEmployeeDto = {
      firstName: 'Alice',
      lastName: 'Martin',
      dateAnciennete: '2024-01-15',
      weeklyHours: 24,
      accountId: 'acc-uuid-1',
    };

    service.update('emp-uuid-1', dto).subscribe((updated) => {
      expect(updated.weeklyHours).toBe(24);
    });

    const req = httpMock.expectOne(`${apiUrl}/emp-uuid-1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(dto);
    req.flush({
      id: 'emp-uuid-1',
      isActive: true,
      skills: [],
      availableSlots: {},
      datesExclues: [],
      ...dto,
    });
  });

  it('should delete an employee via DELETE', () => {
    service.delete('emp-uuid-1').subscribe((res) => {
      expect(res).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/emp-uuid-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});