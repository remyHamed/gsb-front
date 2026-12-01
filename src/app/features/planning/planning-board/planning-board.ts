import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, switchMap } from 'rxjs';
import { Employee } from '../../../core/models/employee.model';
import { Shift } from '../../../core/models/shift.model';
import { Week } from '../../../core/models/week.model';

import { ShiftService } from '../../../core/services/shift.service';
import { WeekService } from '../../../core/services/week.service';
import { EmployeeService } from '../../../core/services/employeeService';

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

  readonly weeks = signal<Week[]>([]);
  readonly selectedWeekId = signal<number | null>(null);
  readonly shifts = signal<Shift[]>([]);
  readonly employees = signal<Employee[]>([]);

  readonly isLoading = signal(false);
  readonly isGenerating = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly employeeNameMap = computed(() => {
    const map = new Map<number, string>();
    for (const emp of this.employees()) {
      map.set(emp.id, emp.name);
    }
    return map;
  });

  readonly shiftForm = this.fb.nonNullable.group({
    date: ['', [Validators.required]],
    startTime: ['11:30', [Validators.required]],
    endTime: ['15:00', [Validators.required]],
    skillsInput: [''],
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
          this.isLoading.set(false);
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Impossible de charger les semaines.');
      },
    });
  }

  onSelectWeek(weekId: number): void {
    this.selectedWeekId.set(weekId);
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

  onGenerateSchedule(): void {
    const weekId = this.selectedWeekId();
    if (!weekId || this.isGenerating()) {
      return;
    }

    this.isGenerating.set(true);
    this.errorMessage.set(null);

    this.weekService
      .generateSchedule(weekId)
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

    const { date, startTime, endTime, skillsInput } = this.shiftForm.getRawValue();
    const skillsRequired = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    this.shiftService
      .create({ weekId, date, startTime, endTime, skillsRequired })
      .subscribe({
        next: (created) => {
          this.shifts.update((list) => [...list, created]);
          this.shiftForm.reset({ date: '', startTime: '11:30', endTime: '15:00', skillsInput: '' });
        },
        error: () => this.errorMessage.set('Impossible de créer le créneau.'),
      });
  }

  onDeleteShift(shiftId: number): void {
    this.shiftService.delete(shiftId).subscribe({
      next: () => {
        this.shifts.update((list) => list.filter((s) => s.id !== shiftId));
      },
      error: () => this.errorMessage.set('Impossible de supprimer le créneau.'),
    });
  }

  getEmployeeName(employeeId: number): string {
    return this.employeeNameMap().get(employeeId) ?? `Employé #${employeeId}`;
  }
}