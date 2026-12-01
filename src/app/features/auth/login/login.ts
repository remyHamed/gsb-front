import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth } from '../../../core/auth/auth';
import { Router, RouterLink } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { finalize } from 'rxjs';
import { DoraMascotComponent } from '../../../shared/components/dora-mascot/dora-mascot.component';

@Component({
  imports: [ReactiveFormsModule, RouterLink, DoraMascotComponent],
  selector: 'app-login',
  standalone: true,
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.auth
    .login(this.loginForm.getRawValue())
    .pipe(finalize(() => {
      this.isLoading.set(false);
    }))
      .subscribe({
        next: () => {
          this.router.navigate(['/planning']);
        },
        error: (err) => {
          if (err?.status === 401) {
            this.errorMessage.set('Identifiants invalides. Vérifiez votre email et votre mot de passe.');
          } else {
            this.errorMessage.set('Une erreur serveur est survenue. Réessayez plus tard.');
          }
        },
      });
  }
}
