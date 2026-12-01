import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../../../core/services/employeeService';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-employee-list',
  styleUrl: './employee-list.scss',
  templateUrl: './employee-list.html',
})
export class EmployeeList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);

  readonly employees = signal<Employee[]>([]);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedDays = signal<number[]>([1, 2, 3, 4, 5]);

  readonly weekDays = [
    { value: 1, label: 'Lun' },
    { value: 2, label: 'Mar' },
    { value: 3, label: 'Mer' },
    { value: 4, label: 'Jeu' },
    { value: 5, label: 'Ven' },
    { value: 6, label: 'Sam' },
    { value: 7, label: 'Dim' },
  ];

  readonly createForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    dateAnciennete: [new Date().toISOString().slice(0, 10), [Validators.required]],
    weeklyHours: [35, [Validators.required, Validators.min(0), Validators.max(60)]],
    accountId: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    skillsInput: [''],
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

  toggleDay(day: number): void {
    this.selectedDays.update((days) =>
      days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b)
    );
  }

  onCreateSubmit(): void {
    if (this.createForm.invalid || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const { firstName, lastName, dateAnciennete, weeklyHours, accountId, skillsInput } =
      this.createForm.getRawValue();

    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    this.employeeService
      .create({
        firstName,
        lastName,
        dateAnciennete,
        weeklyHours,
        accountId,
        joursDisponibles: this.selectedDays(),
        datesExclues: [],
        skills,
      })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (created) => {
          this.employees.update((list) => [...list, created]);
          this.createForm.reset({
            firstName: '',
            lastName: '',
            dateAnciennete: new Date().toISOString().slice(0, 10),
            weeklyHours: 35,
            accountId: '',
            skillsInput: '',
          });
          this.selectedDays.set([1, 2, 3, 4, 5]);
        },
        error: () => this.errorMessage.set("Erreur lors de l'ajout de l'employé."),
      });
  }

  onDelete(id: string): void {
    this.employeeService.delete(id).subscribe({
      next: () => this.employees.update((list) => list.filter((emp) => emp.id !== id)),
      error: () => this.errorMessage.set("Impossible de supprimer l'employé."),
    });
  }
}