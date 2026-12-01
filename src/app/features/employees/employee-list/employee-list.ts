import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../../../core/services/employeeService';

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

  readonly createForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    weeklyHours: [35, [Validators.required, Validators.min(1), Validators.max(60)]],
    accountId: ['', [Validators.required]],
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
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({
        next: (data) => {
          this.employees.set(data);
        },
        error: () => {
          this.errorMessage.set('Impossible de charger la liste des employés.');
        },
      });
  }

  onCreateSubmit(): void {
    if (this.createForm.invalid || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const { name, weeklyHours, accountId, skillsInput } = this.createForm.getRawValue();
    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    this.employeeService
      .create({ name, weeklyHours, accountId, skills })
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
        })
      )
      .subscribe({
        next: (created) => {
          this.employees.update((list) => [...list, created]);
          this.createForm.reset({ name: '', weeklyHours: 35, accountId: '', skillsInput: '' });
        },
        error: () => {
          this.errorMessage.set("Erreur lors de l'ajout de l'employé.");
        },
      });
  }

  onDelete(id: number): void {
    this.employeeService.delete(id).subscribe({
      next: () => {
        this.employees.update((list) => list.filter((emp) => emp.id !== id));
      },
      error: () => {
        this.errorMessage.set("Impossible de supprimer l'employé.");
      },
    });
  }
}