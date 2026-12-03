import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, forkJoin, switchMap } from 'rxjs';
import { Employee } from '../../../core/models/employee.model';
import { Shift } from '../../../core/models/shift.model';
import { AVAILABLE_SKILLS, Skill } from '../../../core/models/skill.model';
import { Week } from '../../../core/models/week.model';
import { EmployeeService } from '../../../core/services/employeeService';
import { ShiftService } from '../../../core/services/shift.service';
import { WeekCalendarService } from '../../../core/services/week-calendar.service';
import { WeekService } from '../../../core/services/week.service';

@Component({
  selector: 'app-planning-board',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './planning-board.html',
  styleUrl: './planning-board.scss',
})
export class PlanningBoard implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly weekService = inject(WeekService);
  private readonly shiftService = inject(ShiftService);
  private readonly employeeService = inject(EmployeeService);
  private readonly calendarService = inject(WeekCalendarService);

  readonly availableSkills = AVAILABLE_SKILLS;

  readonly weeks = signal<Week[]>([]);
  readonly selectedWeekId = signal<string | null>(null);
  readonly shifts = signal<Shift[]>([]);
  readonly employees = signal<Employee[]>([]);
  readonly selectedSkills = signal<Skill[]>([]);

  readonly isLoading = signal(false);
  readonly isGenerating = signal(false);
  readonly isWeekFormOpen = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly selectedWeek = computed(
    () => this.weeks().find((w) => w.id === this.selectedWeekId()) ?? null
  );

  readonly weekDays = computed(() => {
    const week = this.selectedWeek();
    return week ? this.calendarService.buildWeekDays(week.startDate) : [];
  });

  readonly mondayOptions = computed(() => {
    const existingDates = new Set(this.weeks().map((w) => w.startDate));
    return this.calendarService
      .buildUpcomingMondays()
      .filter((opt) => !existingDates.has(opt.startDate));
  });

  readonly employeeNameMap = computed(() => {
    const map = new Map<string, string>();
    for (const emp of this.employees()) {
      map.set(emp.id, `${emp.firstName} ${emp.lastName}`.trim());
    }
    return map;
  });

  readonly activeEmployees = computed(() =>
    this.employees().filter((emp) => emp.isActive)
  );

  readonly weekForm = this.fb.nonNullable.group({
    startDate: ['', [Validators.required]],
  });

  readonly shiftForm = this.fb.nonNullable.group({
    date: ['', [Validators.required]],
    startTime: ['11:30', [Validators.required]],
    endTime: ['15:00', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.employeeService.getAll().subscribe({
      next: (emps) => this.employees.set(emps),
      error: () => this.errorMessage.set('Impossible de charger les employés.'),
    });

    this.weekService.getAll().subscribe({
      next: (weeks) => {
        this.weeks.set(weeks);
        if (weeks.length > 0) {
          this.onSelectWeek(weeks[0].id);
        } else {
          this.isWeekFormOpen.set(true);
          this.isLoading.set(false);
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Impossible de charger les semaines.');
      },
    });
  }

  toggleWeekForm(): void {
    this.isWeekFormOpen.update((open) => !open);
  }

  toggleSkill(skill: Skill): void {
    this.selectedSkills.update((skills) =>
      skills.includes(skill) ? skills.filter((s) => s !== skill) : [...skills, skill]
    );
  }

  onCreateWeek(): void {
    if (this.weekForm.invalid) {
      return;
    }

    const { startDate } = this.weekForm.getRawValue();
    const { year, weekNumber } = this.calendarService.getIsoWeekInfo(startDate);
    this.errorMessage.set(null);

    this.weekService.create({ year, weekNumber, startDate }).subscribe({
      next: (created) => {
        this.weeks.update((list) => [...list, created]);
        this.weekForm.reset({ startDate: '' });
        this.isWeekFormOpen.set(false);
        this.onSelectWeek(created.id);
      },
      error: () => this.errorMessage.set('Impossible de créer la semaine.'),
    });
  }

  onSelectWeek(weekId: string): void {
    if (!weekId) {
      return;
    }
    this.selectedWeekId.set(weekId);
    this.shiftForm.patchValue({ date: '' });
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.shiftService
      .getByWeek(weekId)
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({
        next: (shifts) => this.shifts.set(shifts),
        error: () => this.errorMessage.set('Impossible de charger les créneaux de cette semaine.'),
      });
  }

  onGenerateFullWeek(): void {
    const week = this.selectedWeek();
    if (!week || this.isGenerating()) {
      return;
    }

    const shiftDtos = this.calendarService.buildStandardWeekShifts(week.id, week.startDate);
    this.isGenerating.set(true);
    this.errorMessage.set(null);

    forkJoin(shiftDtos.map((dto) => this.shiftService.create(dto)))
      .pipe(
        switchMap(() => this.weekService.generateSchedule(week.id, 1)),
        switchMap(() => this.shiftService.getByWeek(week.id)),
        finalize(() => {
          this.isGenerating.set(false);
        })
      )
      .subscribe({
        next: (updatedShifts) => this.shifts.set(updatedShifts),
        error: () =>
          this.errorMessage.set('Erreur lors de la génération automatique de la semaine type.'),
      });
  }

  onGenerateSchedule(): void {
    const weekId = this.selectedWeekId();
    if (!weekId || this.isGenerating()) {
      return;
    }

    this.isGenerating.set(true);
    this.errorMessage.set(null);

    this.weekService
      .generateSchedule(weekId, 1)
      .pipe(
        switchMap(() => this.shiftService.getByWeek(weekId)),
        finalize(() => {
          this.isGenerating.set(false);
        })
      )
      .subscribe({
        next: (updatedShifts) => this.shifts.set(updatedShifts),
        error: () => this.errorMessage.set('Erreur lors de la génération automatique du planning.'),
      });
  }

  onCreateShift(): void {
    const weekId = this.selectedWeekId();
    if (!weekId || this.shiftForm.invalid) {
      return;
    }

    const { date, startTime, endTime } = this.shiftForm.getRawValue();

    this.shiftService
      .create({
        weekId,
        date,
        startTime,
        endTime,
        skillsRequired: this.selectedSkills(),
      })
      .subscribe({
        next: (created) => {
          this.shifts.update((list) => [...list, created]);
          this.shiftForm.reset({ date: '', startTime: '11:30', endTime: '15:00' });
          this.selectedSkills.set([]);
        },
        error: () => this.errorMessage.set('Impossible de créer le créneau.'),
      });
  }

  onAssignEmployee(shiftId: string, employeeId: string): void {
    if (!employeeId) {
      return;
    }

    this.errorMessage.set(null);
    this.shiftService.assignEmployee(shiftId, employeeId).subscribe({
      next: (updatedShift) => {
        this.shifts.update((list) =>
          list.map((s) => (s.id === shiftId ? updatedShift : s))
        );
      },
      error: () => this.errorMessage.set("Impossible d'assigner cet employé au créneau."),
    });
  }

  onDeleteShift(shiftId: string): void {
    this.shiftService.delete(shiftId).subscribe({
      next: () => {
        this.shifts.update((list) => list.filter((s) => s.id !== shiftId));
      },
      error: () => this.errorMessage.set('Impossible de supprimer le créneau.'),
    });
  }

  getAvailableEmployeesForShift(shift: Shift): Employee[] {
    return this.activeEmployees().filter(
      (emp) => !shift.assignedEmployeeIds.includes(emp.id)
    );
  }

  getEmployeeName(employeeId: string): string {
    return this.employeeNameMap().get(employeeId) ?? `Employé #${employeeId}`;
  }
}