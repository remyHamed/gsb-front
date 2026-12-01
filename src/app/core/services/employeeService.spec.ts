import { TestBed } from '@angular/core/testing';
import { EmployeeService } from './employeeService';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { provideHttpClient } from '@angular/common/http';
import { CreateEmployeeDto, Employee, UpdateEmployeeDto } from '../models/employee.model';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/employees`;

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
        id: 1,
        name: 'Alice',
        weeklyHours: 35,
        isActive: true,
        skills: ['cuisine'],
        availableSlots: {},
        excludedDates: [],
        accountId: 'acc-1',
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
      name: 'Bob',
      weeklyHours: 39,
      accountId: 'acc-2',
      skills: ['service'],
    };

    service.create(dto).subscribe((created) => {
      expect(created.id).toBe(2);
      expect(created.name).toBe('Bob');
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush({
      id: 2,
      isActive: true,
      skills: ['service'],
      availableSlots: {},
      excludedDates: [],
      ...dto,
    });
  });

  it('should update an employee via PATCH', () => {
    const dto: UpdateEmployeeDto = { weeklyHours: 24 };

    service.update(1, dto).subscribe((updated) => {
      expect(updated.weeklyHours).toBe(24);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(dto);
    req.flush({ id: 1, name: 'Alice', weeklyHours: 24 });
  });

  it('should delete an employee via DELETE', () => {
    service.delete(1).subscribe((res) => {
      expect(res).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});