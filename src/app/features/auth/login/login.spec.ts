import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Login } from './login';
import { Auth } from '../../../core/auth/auth';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  let authStub: { login: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    authStub = {
      login: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: authStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('should disable submit button when form is empty or email is invalid', () => {
    const submitBtn: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(submitBtn.disabled).toBe(true);

    component.loginForm.setValue({ email: 'not-an-email', password: 'secret' });
    fixture.detectChanges();

    expect(component.loginForm.invalid).toBe(true);
    expect(submitBtn.disabled).toBe(true);
  });

  it('should call auth.login and navigate to /planning on valid submit', () => {
    authStub.login.mockReturnValue(of({ token: 'fake-jwt' }));

    component.loginForm.setValue({
      email: 'manager@gsb.fr',
      password: 'Password123!',
    });
    fixture.detectChanges();

    const submitBtn: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(submitBtn.disabled).toBe(false);

    component.onSubmit();

    expect(authStub.login).toHaveBeenCalledWith({
      email: 'manager@gsb.fr',
      password: 'Password123!',
    });
    expect(router.navigate).toHaveBeenCalledWith(['/planning']);
  });

  it('should display an error message when login fails', () => {
    authStub.login.mockReturnValue(
      throwError(() => ({ status: 401, error: { message: 'Invalid credentials.' } }))
    );

    component.loginForm.setValue({
      email: 'manager@gsb.fr',
      password: 'wrong-password',
    });
    component.onSubmit();
    fixture.detectChanges();

    const alertEl: HTMLElement | null = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alertEl).not.toBeNull();
    expect(alertEl?.textContent).toContain('Identifiants invalides');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});