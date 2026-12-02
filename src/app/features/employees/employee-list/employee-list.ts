import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, switchMap } from 'rxjs';
import { Auth } from '../../../core/auth/auth';
import { Employee } from '../../../core/models/employee.model';
import { AVAILABLE_SKILLS, Skill } from '../../../core/models/skill.model';
import { WEEK_DAYS, WeekDayNumber } from '../../../core/models/week-day.model';
import { EmployeeService } from '../../../core/services/employeeService';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-employee-list',
  styleUrl: './employee-list.scss',
  templateUrl: './employee-list.html',
})
export class EmployeeList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly employeeService = inject(EmployeeService);

  readonly weekDays = WEEK_DAYS;
  readonly availableSkills = AVAILABLE_SKILLS;

  readonly employees = signal<Employee[]>([]);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedDays = signal<WeekDayNumber[]>([1, 2, 3, 4, 5]);
  readonly selectedSkills = signal<Skill[]>([]);

  readonly createForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    dateAnciennete: [new Date().toISOString().slice(0, 10), [Validators.required]],
    weeklyHours: [35, [Validators.required, Validators.min(0), Validators.max(60)]],
  });

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.employeeService
      .getAll()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (data) => this.employees.set(data),
        error: () => this.errorMessage.set('Impossible de charger la liste des employés.'),
      });
  }

  toggleDay(day: WeekDayNumber): void {
    this.selectedDays.update((days) =>
      days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b)
    );
  }

  toggleSkill(skill: Skill): void {
    this.selectedSkills.update((skills) =>
      skills.includes(skill) ? skills.filter((s) => s !== skill) : [...skills, skill]
    );
  }

  onCreateSubmit(): void {
    if (this.createForm.invalid || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const { firstName, lastName, email, password, dateAnciennete, weeklyHours } =
      this.createForm.getRawValue();

    this.auth
      .register({ email, password })
      .pipe(
        switchMap((account) =>
          this.employeeService.create({
            firstName,
            lastName,
            dateAnciennete,
            weeklyHours,
            accountId: account.id,
            joursDisponibles: this.selectedDays(),
            datesExclues: [],
            skills: this.selectedSkills(),
          })
        ),
        finalize(() => this.isSubmitting.set(false))
      )
      .subscribe({
        next: (created) => {
          this.employees.update((list) => [...list, created]);
          this.createForm.reset({
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            dateAnciennete: new Date().toISOString().slice(0, 10),
            weeklyHours: 35,
          });
          this.selectedDays.set([1, 2, 3, 4, 5]);
          this.selectedSkills.set([]);
        },
        error: (err) => {
          this.errorMessage.set(
            err?.error?.message ?? err?.error?.detail ?? "Erreur lors de l'ajout de l'employé."
          );
        },
      });
  }

  onDelete(id: string): void {
    this.employeeService.delete(id).subscribe({
      next: () => this.employees.update((list) => list.filter((emp) => emp.id !== id)),
      error: () => this.errorMessage.set("Impossible de supprimer l'employé."),
    });
  }
}