import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { EmployeeList } from './employee-list';
import { Auth } from '../../../core/auth/auth';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../../../core/services/employeeService';

describe('EmployeeList', () => {
  let fixture: ComponentFixture<EmployeeList>;
  let component: EmployeeList;
  let authStub: {
    register: ReturnType<typeof vi.fn>;
  };
  let employeeServiceStub: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  const mockEmployees: Employee[] = [
    {
      id: 'emp-uuid-1',
      firstName: 'Alice',
      lastName: 'Martin',
      dateAnciennete: '2024-01-15',
      weeklyHours: 35,
      isActive: true,
      skills: ['service', 'etage_master'],
      availableSlots: {},
      datesExclues: [],
      accountId: 'acc-uuid-1',
    },
  ];

  beforeEach(async () => {
    authStub = {
      register: vi.fn(),
    };
    employeeServiceStub = {
      getAll: vi.fn().mockReturnValue(of(mockEmployees)),
      create: vi.fn(),
      delete: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [EmployeeList],
      providers: [
        { provide: Auth, useValue: authStub },
        { provide: EmployeeService, useValue: employeeServiceStub },
      ],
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
    expect(rows[0].textContent).toContain('service');
  });

  it('should register account then create a new employee and append it to the list', () => {
    const generatedAccountId = '22222222-2222-2222-2222-222222222222';
    authStub.register.mockReturnValue(
      of({ id: generatedAccountId, email: 'bob.dupont@gsb.fr', roles: ['ROLE_EMPLOYEE'] })
    );

    const createdEmployee: Employee = {
      id: 'emp-uuid-2',
      firstName: 'Bob',
      lastName: 'Dupont',
      dateAnciennete: '2025-03-01',
      weeklyHours: 39,
      isActive: true,
      skills: ['service', 'bar'],
      availableSlots: {},
      datesExclues: [],
      accountId: generatedAccountId,
    };
    employeeServiceStub.create.mockReturnValue(of(createdEmployee));

    component.createForm.setValue({
      firstName: 'Bob',
      lastName: 'Dupont',
      email: 'bob.dupont@gsb.fr',
      password: 'Password123!',
      dateAnciennete: '2025-03-01',
      weeklyHours: 39,
    });
    component.selectedDays.set([1, 2, 3, 4, 5]);
    component.toggleSkill('service');
    component.toggleSkill('bar');
    component.onCreateSubmit();
    fixture.detectChanges();

    expect(authStub.register).toHaveBeenCalledWith({
      email: 'bob.dupont@gsb.fr',
      password: 'Password123!',
    });
    expect(employeeServiceStub.create).toHaveBeenCalledWith({
      firstName: 'Bob',
      lastName: 'Dupont',
      dateAnciennete: '2025-03-01',
      weeklyHours: 39,
      accountId: generatedAccountId,
      joursDisponibles: [1, 2, 3, 4, 5],
      datesExclues: [],
      skills: ['service', 'bar'],
    });
    expect(component.employees().length).toBe(2);
  });

  it('should delete an employee and remove it from the list', () => {
    employeeServiceStub.delete.mockReturnValue(of(undefined));

    component.onDelete('emp-uuid-1');
    fixture.detectChanges();

    expect(employeeServiceStub.delete).toHaveBeenCalledWith('emp-uuid-1');
    expect(component.employees().length).toBe(0);
  });
});