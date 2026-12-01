import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { EmployeeList } from './employee-list';

import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../../../core/services/employeeService';

describe('EmployeeList', () => {
  let fixture: ComponentFixture<EmployeeList>;
  let component: EmployeeList;
  let employeeServiceStub: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  const mockEmployees: Employee[] = [
    {
      id: 1,
      name: 'Alice Martin',
      weeklyHours: 35,
      isActive: true,
      skills: ['cuisine', 'plonge'],
      availableSlots: {},
      excludedDates: [],
      accountId: 'acc-1',
    },
  ];

  beforeEach(async () => {
    employeeServiceStub = {
      getAll: vi.fn().mockReturnValue(of(mockEmployees)),
      create: vi.fn(),
      delete: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [EmployeeList],
      providers: [{ provide: EmployeeService, useValue: employeeServiceStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load and display employees on init', () => {
    expect(employeeServiceStub.getAll).toHaveBeenCalledTimes(1);
    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Alice Martin');
    expect(rows[0].textContent).toContain('35h');
    expect(rows[0].textContent).toContain('cuisine');
  });

  it('should create a new employee and append it to the list', () => {
    const createdEmployee: Employee = {
      id: 2,
      name: 'Bob Dupont',
      weeklyHours: 39,
      isActive: true,
      skills: ['service', 'bar'],
      availableSlots: {},
      excludedDates: [],
      accountId: 'acc-2',
    };
    employeeServiceStub.create.mockReturnValue(of(createdEmployee));

    component.createForm.setValue({
      name: 'Bob Dupont',
      weeklyHours: 39,
      accountId: 'acc-2',
      skillsInput: 'service, bar',
    });
    component.onCreateSubmit();
    fixture.detectChanges();

    expect(employeeServiceStub.create).toHaveBeenCalledWith({
      name: 'Bob Dupont',
      weeklyHours: 39,
      accountId: 'acc-2',
      skills: ['service', 'bar'],
    });
    expect(component.employees().length).toBe(2);
  });

  it('should delete an employee and remove it from the list', () => {
    employeeServiceStub.delete.mockReturnValue(of(undefined));

    component.onDelete(1);
    fixture.detectChanges();

    expect(employeeServiceStub.delete).toHaveBeenCalledWith(1);
    expect(component.employees().length).toBe(0);
  });
});