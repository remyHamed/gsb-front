import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { PlanningBoard } from './planning-board';
import { WeekService } from '../../../core/services/week.service';
import { ShiftService } from '../../../core/services/shift.service';
import { Week } from '../../../core/models/week.model';
import { Shift } from '../../../core/models/shift.model';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../../../core/services/employeeService';

describe('PlanningBoard', () => {
  let fixture: ComponentFixture<PlanningBoard>;
  let component: PlanningBoard;

  let weekServiceStub: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    generateSchedule: ReturnType<typeof vi.fn>;
  };
  let shiftServiceStub: {
    getByWeek: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    assignEmployee: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let employeeServiceStub: {
    getAll: ReturnType<typeof vi.fn>;
  };

  const mockWeeks: Week[] = [
    { id: 1, year: 2026, weekNumber: 49, startDate: '2026-11-30' },
    { id: 2, year: 2026, weekNumber: 50, startDate: '2026-12-07' },
  ];

  const mockEmployees: Employee[] = [
    {
      id: 1,
      name: 'Alice Martin',
      weeklyHours: 35,
      isActive: true,
      skills: ['service'],
      availableSlots: {},
      excludedDates: [],
      accountId: 'acc-1',
    },
    {
      id: 2,
      name: 'Bob Dupont',
      weeklyHours: 35,
      isActive: true,
      skills: ['cuisine'],
      availableSlots: {},
      excludedDates: [],
      accountId: 'acc-2',
    },
  ];

  const mockShifts: Shift[] = [
    {
      id: 10,
      weekId: 1,
      date: '2026-12-01',
      startTime: '11:30',
      endTime: '15:00',
      skillsRequired: ['service'],
      assignedEmployeeIds: [1],
    },
  ];

  beforeEach(async () => {
    weekServiceStub = {
      getAll: vi.fn().mockReturnValue(of(mockWeeks)),
      create: vi.fn(),
      generateSchedule: vi.fn().mockReturnValue(of({ status: 'generated' })),
    };

    shiftServiceStub = {
      getByWeek: vi.fn().mockReturnValue(of(mockShifts)),
      create: vi.fn(),
      assignEmployee: vi.fn(),
      delete: vi.fn().mockReturnValue(of(undefined)),
    };

    employeeServiceStub = {
      getAll: vi.fn().mockReturnValue(of(mockEmployees)),
    };

    await TestBed.configureTestingModule({
      imports: [PlanningBoard],
      providers: [
        { provide: WeekService, useValue: weekServiceStub },
        { provide: ShiftService, useValue: shiftServiceStub },
        { provide: EmployeeService, useValue: employeeServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlanningBoard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load weeks, employees, and shifts for the first week on init', () => {
    expect(weekServiceStub.getAll).toHaveBeenCalledTimes(1);
    expect(employeeServiceStub.getAll).toHaveBeenCalledTimes(1);
    expect(shiftServiceStub.getByWeek).toHaveBeenCalledWith(1);
    expect(component.selectedWeekId()).toBe(1);

    const shiftCards = fixture.nativeElement.querySelectorAll('[data-testid="shift-card"]');
    expect(shiftCards.length).toBe(1);
    expect(shiftCards[0].textContent).toContain('11:30 - 15:00');
    expect(shiftCards[0].textContent).toContain('Alice Martin');
  });

  it('should reload shifts when selecting another week', () => {
    shiftServiceStub.getByWeek.mockReturnValue(of([]));

    component.onSelectWeek(2);
    fixture.detectChanges();

    expect(component.selectedWeekId()).toBe(2);
    expect(shiftServiceStub.getByWeek).toHaveBeenCalledWith(2);
  });

  it('should create a week and select it', () => {
    const newWeek: Week = { id: 3, year: 2026, weekNumber: 51, startDate: '2026-12-14' };
    weekServiceStub.create.mockReturnValue(of(newWeek));
    shiftServiceStub.getByWeek.mockReturnValue(of([]));

    component.weekForm.setValue({
      year: 2026,
      weekNumber: 51,
      startDate: '2026-12-14',
    });
    component.onCreateWeek();
    fixture.detectChanges();

    expect(weekServiceStub.create).toHaveBeenCalledWith({
      year: 2026,
      weekNumber: 51,
      startDate: '2026-12-14',
    });
    expect(component.weeks().length).toBe(3);
    expect(component.selectedWeekId()).toBe(3);
  });

  it('should trigger schedule generation and reload shifts for current week', () => {
    component.onGenerateSchedule();
    fixture.detectChanges();

    expect(weekServiceStub.generateSchedule).toHaveBeenCalledWith(1);
    expect(shiftServiceStub.getByWeek).toHaveBeenCalledTimes(2);
  });

  it('should create a shift and add it to the current week list', () => {
    const newShift: Shift = {
      id: 11,
      weekId: 1,
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
      skillsRequired: ['cuisine'],
      assignedEmployeeIds: [],
    };
    shiftServiceStub.create.mockReturnValue(of(newShift));

    component.shiftForm.setValue({
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
      skillsInput: 'cuisine',
    });
    component.onCreateShift();
    fixture.detectChanges();

    expect(shiftServiceStub.create).toHaveBeenCalledWith({
      weekId: 1,
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
      skillsRequired: ['cuisine'],
    });
    expect(component.shifts().length).toBe(2);
  });

  it('should manually assign an employee to a shift and update the shift state', () => {
    const updatedShift: Shift = {
      ...mockShifts[0],
      assignedEmployeeIds: [1, 2],
    };
    shiftServiceStub.assignEmployee.mockReturnValue(of(updatedShift));

    component.onAssignEmployee(10, 2);
    fixture.detectChanges();

    expect(shiftServiceStub.assignEmployee).toHaveBeenCalledWith(10, 2);
    expect(component.shifts()[0].assignedEmployeeIds).toEqual([1, 2]);
  });
});