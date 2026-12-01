import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Register } from './register';
import { Auth } from '../../../core/auth/auth';

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let component: Register;
  let authStub: { register: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    authStub = {
      register: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: authStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('should keep form invalid when email is invalid or password is too short', () => {
    component.registerForm.setValue({
      email: 'bad-email',
      password: '123',
      role: 'ROLE_EMPLOYEE',
    });
    fixture.detectChanges();

    const submitBtn: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(component.registerForm.invalid).toBe(true);
    expect(submitBtn.disabled).toBe(true);
  });

  it('should call auth.register with roles array and navigate to /login on valid submit', () => {
    authStub.register.mockReturnValue(
      of({ id: '1', email: 'new@gsb.fr', roles: ['ROLE_MANAGER'] })
    );

    component.registerForm.setValue({
      email: 'new@gsb.fr',
      password: 'Password123!',
      role: 'ROLE_MANAGER',
    });
    fixture.detectChanges();

    component.onSubmit();

    expect(authStub.register).toHaveBeenCalledWith({
      email: 'new@gsb.fr',
      password: 'Password123!',
      roles: ['ROLE_MANAGER'],
    });
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should display an error message when registration fails', () => {
    authStub.register.mockReturnValue(
      throwError(() => ({ status: 409, error: { message: 'Email already in use' } }))
    );

    component.registerForm.setValue({
      email: 'existing@gsb.fr',
      password: 'Password123!',
      role: 'ROLE_EMPLOYEE',
    });
    component.onSubmit();
    fixture.detectChanges();

    const alertEl: HTMLElement | null = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alertEl).not.toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});