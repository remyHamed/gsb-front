import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { vi } from 'vitest';
import { authGuard } from './auth.guard';
import { Auth } from '../auth';

describe('authGuard', () => {
  let authStub: { isAuthenticated: ReturnType<typeof vi.fn> };
  let router: Router;

  const mockRoute = {} as ActivatedRouteSnapshot;
  const mockState = { url: '/planning' } as RouterStateSnapshot;

  beforeEach(() => {
    authStub = {
      isAuthenticated: vi.fn().mockReturnValue(false),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: Auth, useValue: authStub }],
    });

    router = TestBed.inject(Router);
  });

  it('should return true when user is authenticated', () => {
    authStub.isAuthenticated.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState));

    expect(result).toBe(true);
  });

  it('should redirect to /login UrlTree when user is not authenticated', () => {
    authStub.isAuthenticated.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState));

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });
});