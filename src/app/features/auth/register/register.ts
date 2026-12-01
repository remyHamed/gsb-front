import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Role } from '../../../core/models/role.model';
import { Auth } from '../../../core/auth/auth';
import { Router } from '@angular/router';
import { DoraMascotComponent } from '../../../shared/components/dora-mascot/dora-mascot.component';

@Component({
  imports: [DoraMascotComponent, ReactiveFormsModule],
  selector: 'app-register',
  styleUrl: './register.scss',
  templateUrl: './register.html',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly registerForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['ROLE_EMPLOYEE' as Role, [Validators.required]],
  });

  onSubmit(): void {
    if (this.registerForm.invalid || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { email, password, role } = this.registerForm.getRawValue();

    this.auth
      .register({ email, password, roles: [role] })
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({
        next: () => {
          this.router.navigate(['/login']);
        },
        error: (err) => {
          if (err?.status === 409) {
            this.errorMessage.set('Cet email est déjà utilisé.');
          } else {
            this.errorMessage.set('Impossible de créer le compte. Vérifiez vos informations.');
          }
        },
      });
  }
}