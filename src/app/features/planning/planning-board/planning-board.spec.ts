import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { PlanningBoard } from './planning-board';
import { Employee } from '../../../core/models/employee.model';
import { Shift } from '../../../core/models/shift.model';
import { Week } from '../../../core/models/week.model';
import { EmployeeService } from '../../../core/services/employeeService';
import { ShiftService } from '../../../core/services/shift.service';
import { WeekService } from '../../../core/services/week.service';

describe('PlanningBoard', () => {
  let fixture: ComponentFixture<PlanningBoard>;
  let component: PlanningBoard;

  let weekServiceStub: {
    getAll: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    generateFull: ReturnType<typeof vi.fn>;
    generateStandard: ReturnType<typeof vi.fn>;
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
    { id: 'week-uuid-1', year: 2026, weekNumber: 49, startDate: '2026-11-30' },
    { id: 'week-uuid-2', year: 2026, weekNumber: 50, startDate: '2026-12-07' },
  ];

  const mockEmployees: Employee[] = [
    {
      id: 'emp-uuid-1',
      firstName: 'Alice',
      lastName: 'Martin',
      dateAnciennete: '2024-01-15',
      weeklyHours: 35,
      isActive: true,
      skills: ['service'],
      availableSlots: {},
      datesExclues: [],
      accountId: 'acc-uuid-1',
    },
    {
      id: 'emp-uuid-2',
      firstName: 'Bob',
      lastName: 'Dupont',
      dateAnciennete: '2024-06-01',
      weeklyHours: 35,
      isActive: true,
      skills: ['bar'],
      availableSlots: {},
      datesExclues: [],
      accountId: 'acc-uuid-2',
    },
  ];

  const mockShifts: Shift[] = [
    {
      id: 'shift-uuid-10',
      weekId: 'week-uuid-1',
      date: '2026-12-01',
      startTime: '11:30',
      endTime: '15:00',
      skillsRequired: ['service'],
      assignedEmployeeIds: ['emp-uuid-1'],
    },
  ];

  beforeEach(async () => {
    weekServiceStub = {
      getAll: vi.fn().mockReturnValue(of(mockWeeks)),
      create: vi.fn(),
      generateFull: vi.fn().mockReturnValue(
        of({
          ...mockWeeks[0],
          shifts: mockShifts,
          warnings: [],
        })
      ),
      generateStandard: vi.fn().mockReturnValue(
        of({
          ...mockWeeks[0],
          shifts: mockShifts,
        })
      ),
      generateSchedule: vi.fn().mockReturnValue(
        of({
          ...mockWeeks[0],
          shifts: mockShifts,
        })
      ),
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
    expect(shiftServiceStub.getByWeek).toHaveBeenCalledWith('week-uuid-1');
    expect(component.selectedWeekId()).toBe('week-uuid-1');
    expect(component.weekDays().length).toBe(7);

    const shiftCards = fixture.nativeElement.querySelectorAll('[data-testid="shift-card"]');
    expect(shiftCards.length).toBe(1);
    expect(shiftCards[0].textContent).toContain('11:30 - 15:00');
    expect(shiftCards[0].textContent).toContain('Alice Martin');
  });

  it('should open generator automatically when selecting an empty week', () => {
    shiftServiceStub.getByWeek.mockReturnValue(of([]));

    component.onSelectWeek('week-uuid-2');
    fixture.detectChanges();

    expect(component.selectedWeekId()).toBe('week-uuid-2');
    expect(component.isGeneratorOpen()).toBe(true);
  });

  it('should generate full schedule with parameters in a single API call', () => {
    shiftServiceStub.getByWeek.mockReturnValue(of([]));
    component.onSelectWeek('week-uuid-2');
    fixture.detectChanges();

    component.onGenerateFullSchedule();
    fixture.detectChanges();

    expect(weekServiceStub.generateFull).toHaveBeenCalledWith(
      'week-uuid-2',
      expect.objectContaining({
        openDays: [1, 2, 3, 4, 5, 6, 7],
        lunchStart: '11:30',
        lunchEnd: '15:00',
        dinnerStart: '18:00',
        dinnerEnd: '22:30',
        minStaff: 6,
        maxStaff: 8,
        respectWeeklyHours: true,
        allowDoubleShift: false,
      })
    );
    expect(component.shifts()).toEqual(mockShifts);
    expect(component.isGeneratorOpen()).toBe(false);
  });

  it('should create a week from a selected Monday and compute ISO year/weekNumber', () => {
    const newWeek: Week = { id: 'week-uuid-3', year: 2026, weekNumber: 51, startDate: '2026-12-14' };
    weekServiceStub.create.mockReturnValue(of(newWeek));
    shiftServiceStub.getByWeek.mockReturnValue(of([]));

    component.weekForm.setValue({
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
    expect(component.selectedWeekId()).toBe('week-uuid-3');
  });

  it('should create a shift with selected skills and close the shift form', () => {
    const newShift: Shift = {
      id: 'shift-uuid-11',
      weekId: 'week-uuid-1',
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
      skillsRequired: ['bar', 'etage_master'],
      assignedEmployeeIds: [],
    };
    shiftServiceStub.create.mockReturnValue(of(newShift));
    component.isShiftFormOpen.set(true);

    component.shiftForm.setValue({
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
    });
    component.toggleSkill('bar');
    component.toggleSkill('etage_master');
    component.onCreateShift();
    fixture.detectChanges();

    expect(shiftServiceStub.create).toHaveBeenCalledWith({
      weekId: 'week-uuid-1',
      date: '2026-12-02',
      startTime: '18:30',
      endTime: '23:00',
      skillsRequired: ['bar', 'etage_master'],
    });
    expect(component.selectedSkills()).toEqual([]);
    expect(component.isShiftFormOpen()).toBe(false);
    expect(component.shifts().length).toBe(2);
  });

  it('should manually assign an employee to a shift and update the shift state', () => {
    const updatedShift: Shift = {
      ...mockShifts[0],
      assignedEmployeeIds: ['emp-uuid-1', 'emp-uuid-2'],
    };
    shiftServiceStub.assignEmployee.mockReturnValue(of(updatedShift));

    component.onAssignEmployee('shift-uuid-10', 'emp-uuid-2');
    fixture.detectChanges();

    expect(shiftServiceStub.assignEmployee).toHaveBeenCalledWith('shift-uuid-10', 'emp-uuid-2');
    expect(component.shifts()[0].assignedEmployeeIds).toEqual(['emp-uuid-1', 'emp-uuid-2']);
  });
});