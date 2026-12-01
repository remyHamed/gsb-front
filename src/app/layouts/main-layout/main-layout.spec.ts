import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MainLayout } from './main-layout';
import { signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { Auth } from '../../core/auth/auth';
import { DecodedToken } from '../../core/models/auth.model';

describe('MainLayout', () => {
  let fixture: ComponentFixture<MainLayout>;
  let router: Router;
  let currentUserSignal = signal<DecodedToken | null>({
    username: 'manager@gsb.fr',
    roles: ['ROLE_MANAGER'],
    exp: 9999999999,
    iat: 1000000000,
  });
  let isManagerSignal = signal(true);
  let logoutSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    currentUserSignal = signal<DecodedToken | null>({
      username: 'manager@gsb.fr',
      roles: ['ROLE_MANAGER'],
      exp: 9999999999,
      iat: 1000000000,
    });
    isManagerSignal = signal(true);
    logoutSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [MainLayout],
      providers: [
        provideRouter([]),
        {
          provide: Auth,
          useValue: {
            currentUser: currentUserSignal,
            isManager: isManagerSignal,
            logout: logoutSpy,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MainLayout);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('should display the connected user email', () => {
    const userBadge: HTMLElement | null = fixture.nativeElement.querySelector('[data-testid="user-email"]');
    expect(userBadge?.textContent).toContain('manager@gsb.fr');
  });

  it('should show Employees link only when user is a manager', () => {
    let employeesLink = fixture.nativeElement.querySelector('a[routerLink="/employees"]');
    expect(employeesLink).not.toBeNull();

    isManagerSignal.set(false);
    fixture.detectChanges();

    employeesLink = fixture.nativeElement.querySelector('a[routerLink="/employees"]');
    expect(employeesLink).toBeNull();
  });

  it('should call auth.logout and navigate to /login on logout click', () => {
    const logoutBtn: HTMLButtonElement = fixture.nativeElement.querySelector('[data-testid="logout-btn"]');
    logoutBtn.click();

    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});