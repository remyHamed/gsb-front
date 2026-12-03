import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Employee } from '../../../core/models/employee.model';

import { Shift } from '../../../core/models/shift.model';
import { AVAILABLE_SKILLS, Skill } from '../../../core/models/skill.model';
import { Week } from '../../../core/models/week.model';
import { EmployeeService } from '../../../core/services/employeeService';
import { ShiftService } from '../../../core/services/shift.service';
import { WeekCalendarService } from '../../../core/services/week-calendar.service';
import { WeekService } from '../../../core/services/week.service';
import { DEFAULT_DAILY_SHIFT_TEMPLATES } from '../../../core/view-models/shift-template.model';
import { DEFAULT_ROLE_COUNTS, GenerateFullScheduleRequest, RoleCounts, ScheduleWarning, WEEKDAY_OPTIONS } from '../../../core/models/schedule generation.model ';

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
  readonly weekdayOptions = WEEKDAY_OPTIONS;

  readonly weeks = signal<Week[]>([]);
  readonly selectedWeekId = signal<string | null>(null);
  readonly shifts = signal<Shift[]>([]);
  readonly employees = signal<Employee[]>([]);
  readonly selectedSkills = signal<Skill[]>([]);
  readonly warnings = signal<ScheduleWarning[]>([]);

  readonly openDays = signal<number[]>([1, 2, 3, 4, 5, 6, 7]);
  readonly roleCounts = signal<RoleCounts>({ ...DEFAULT_ROLE_COUNTS });
  readonly rolesTotal = computed(() =>
    Object.values(this.roleCounts()).reduce((sum, n) => sum + (n ?? 0), 0)
  );

  readonly isLoading = signal(false);
  readonly isGenerating = signal(false);
  readonly isWeekFormOpen = signal(false);
  readonly isShiftFormOpen = signal(false);
  readonly isGeneratorOpen = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly selectedWeek = computed(
    () => this.weeks().find((w) => w.id === this.selectedWeekId()) ?? null
  );

  readonly weekDays = computed(() => {
    const week = this.selectedWeek();
    return week ? this.calendarService.buildWeekDays(week.startDate) : [];
  });

  readonly shiftsByDay = computed(() => {
    const shifts = this.shifts();
    return this.weekDays().map((day) => ({
      ...day,
      shifts: shifts
        .filter((s) => s.date === day.date)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    }));
  });

  readonly warningByShiftId = computed(() => {
    const map = new Map<string, ScheduleWarning>();
    for (const w of this.warnings()) {
      map.set(w.shiftId, w);
    }
    return map;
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

  readonly generatorForm = this.fb.nonNullable.group({
    lunchStart: ['11:30', [Validators.required]],
    lunchEnd: ['15:00', [Validators.required]],
    dinnerStart: ['18:00', [Validators.required]],
    dinnerEnd: ['22:30', [Validators.required]],
    minStaff: [6, [Validators.required, Validators.min(1), Validators.max(30)]],
    maxStaff: [8, [Validators.required, Validators.min(1), Validators.max(30)]],
    respectWeeklyHours: [true],
    allowDoubleShift: [false],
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
    if (this.isWeekFormOpen()) {
      this.isShiftFormOpen.set(false);
    }
  }

  toggleShiftForm(): void {
    this.isShiftFormOpen.update((open) => !open);
    if (this.isShiftFormOpen()) {
      this.isWeekFormOpen.set(false);
      this.isGeneratorOpen.set(false);
    }
  }

  toggleGenerator(): void {
    this.isGeneratorOpen.update((open) => !open);
    if (this.isGeneratorOpen()) {
      this.isShiftFormOpen.set(false);
    }
  }

  toggleSkill(skill: Skill): void {
    this.selectedSkills.update((skills) =>
      skills.includes(skill) ? skills.filter((s) => s !== skill) : [...skills, skill]
    );
  }

  toggleDay(day: number): void {
    this.openDays.update((days) =>
      days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b)
    );
  }

  setRoleCount(skill: Skill, rawValue: string): void {
    const count = Math.max(0, Math.floor(Number(rawValue)) || 0);
    this.roleCounts.update((roles) => ({ ...roles, [skill]: count }));
  }

  generatorError(): string | null {
    const { minStaff, maxStaff } = this.generatorForm.getRawValue();

    if (this.generatorForm.invalid) {
      return 'Complète les horaires et les effectifs.';
    }
    if (this.openDays().length === 0) {
      return "Choisis au moins un jour d'ouverture.";
    }
    if (minStaff > maxStaff) {
      return "L'effectif minimum ne peut pas dépasser le maximum.";
    }
    if (this.rolesTotal() > maxStaff) {
      return `La composition (${this.rolesTotal()} postes) dépasse l'effectif maximum (${maxStaff}).`;
    }
    return null;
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
    this.isShiftFormOpen.set(false);
    this.shiftForm.patchValue({ date: '' });
    this.warnings.set([]);
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.shiftService
      .getByWeek(weekId)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (shifts) => {
          this.shifts.set(shifts);
          this.isGeneratorOpen.set(shifts.length === 0);
        },
        error: () => this.errorMessage.set('Impossible de charger les créneaux de cette semaine.'),
      });
  }

  onGenerateFullSchedule(): void {
    const weekId = this.selectedWeekId();
    if (!weekId || this.isGenerating() || this.generatorError() !== null) {
      return;
    }

    if (
      this.shifts().length > 0 &&
      !window.confirm('Le planning actuel de cette semaine sera remplacé. Continuer ?')
    ) {
      return;
    }

    const roles: RoleCounts = {};
    for (const [skill, count] of Object.entries(this.roleCounts())) {
      if (count && count > 0) {
        roles[skill as Skill] = count;
      }
    }

    const payload: GenerateFullScheduleRequest = {
      ...this.generatorForm.getRawValue(),
      openDays: this.openDays(),
      roles,
    };

    this.isGenerating.set(true);
    this.errorMessage.set(null);

    this.weekService
      .generateFull(weekId, payload)
      .pipe(finalize(() => this.isGenerating.set(false)))
      .subscribe({
        next: (week) => {
          this.shifts.set([...week.shifts]);
          this.warnings.set(week.warnings ?? []);
          this.isGeneratorOpen.set(false);
        },
        error: (err) =>
          this.errorMessage.set(
            err?.error?.detail ??
              err?.error?.message ??
              "Erreur lors de la génération de l'emploi du temps."
          ),
      });
  }

  onGenerateStandardWeek(): void {
    const weekId = this.selectedWeekId();
    if (!weekId || this.isGenerating()) {
      return;
    }

    this.isGenerating.set(true);
    this.errorMessage.set(null);

    this.weekService
      .generateStandard(weekId, DEFAULT_DAILY_SHIFT_TEMPLATES)
      .pipe(finalize(() => this.isGenerating.set(false)))
      .subscribe({
        next: (updatedWeek) => {
          this.shifts.set([...(updatedWeek.shifts ?? [])]);
        },
        error: () =>
          this.errorMessage.set('Erreur lors de la génération automatique de la semaine.'),
      });
  }

  onAssignRemaining(): void {
    const weekId = this.selectedWeekId();
    if (!weekId || this.isGenerating()) {
      return;
    }

    this.isGenerating.set(true);
    this.errorMessage.set(null);

    this.weekService
      .generateSchedule(weekId, 1)
      .pipe(finalize(() => this.isGenerating.set(false)))
      .subscribe({
        next: (updatedWeek) => {
          this.shifts.set([...(updatedWeek.shifts ?? [])]);
        },
        error: () => this.errorMessage.set("Erreur lors de l'assignation de l'équipe."),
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
          this.isShiftFormOpen.set(false);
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

  serviceLabel(shift: Shift): string {
    return shift.startTime < '16:00' ? 'Midi' : 'Soir';
  }

  describeMissing(warning: ScheduleWarning | undefined): string {
    if (!warning) {
      return '';
    }
    return Object.entries(warning.missingSkills)
      .map(([skill, count]) => {
        const label = AVAILABLE_SKILLS.find((s) => s.value === skill)?.label ?? skill;
        return `${label} ×${count}`;
      })
      .join(', ');
  }
}