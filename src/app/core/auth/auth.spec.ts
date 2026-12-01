import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Auth } from './auth';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, RegisterResponse } from '../models/auth.model';

describe('Auth', () => {
  let service: Auth;
  let httpMock: HttpTestingController;

  const validPayload = btoa(
    JSON.stringify({
      username: 'manager@gsb.fr',
      roles: ['ROLE_MANAGER'],
      iat: 1700000000,
      exp: 4070908800,
    })
  );
  const mockToken = `header.${validPayload}.signature`;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Auth);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should start unauthenticated when no token is stored', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
  });

  it('should authenticate user, store token and decode user profile on login', () => {
    const credentials: LoginRequest = {
      email: 'manager@gsb.fr',
      password: 'Password123!',
    };
    const mockResponse: AuthResponse = { token: mockToken };

    service.login(credentials).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(credentials);
    req.flush(mockResponse);

    expect(localStorage.getItem('gsb_token')).toBe(mockToken);
    expect(service.token()).toBe(mockToken);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.currentUser()?.username).toBe('manager@gsb.fr');
    expect(service.currentUser()?.roles).toContain('ROLE_MANAGER');
  });

  it('should clear token and reset user state on logout', () => {
    localStorage.setItem('gsb_token', mockToken);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const hydratedService = TestBed.inject(Auth);

    expect(hydratedService.isAuthenticated()).toBe(true);

    hydratedService.logout();

    expect(localStorage.getItem('gsb_token')).toBeNull();
    expect(hydratedService.token()).toBeNull();
    expect(hydratedService.currentUser()).toBeNull();
    expect(hydratedService.isAuthenticated()).toBe(false);
  });

  it('should ignore and clear an expired token on startup', () => {
    const expiredPayload = btoa(
      JSON.stringify({
        username: 'manager@gsb.fr',
        roles: ['ROLE_MANAGER'],
        iat: 1600000000,
        exp: 1600003600, // expiré en 2020
      })
    );
    localStorage.setItem('gsb_token', `header.${expiredPayload}.signature`);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const freshService = TestBed.inject(Auth);

    expect(freshService.isAuthenticated()).toBe(false);
    expect(freshService.token()).toBeNull();
    expect(localStorage.getItem('gsb_token')).toBeNull();
  });

  it('should send a POST request on register and return created account', () => {
const payload: RegisterRequest = {
      email: 'new.user@gsb.fr',
      password: 'Password123!',
      roles: ['ROLE_EMPLOYEE'],
    };
    const mockCreated: RegisterResponse = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      email: 'new.user@gsb.fr',
      roles: ['ROLE_EMPLOYEE'],
    };

    service.register(payload).subscribe((res) => {
      expect(res).toEqual(mockCreated);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockCreated);
  });

  it('should expose role helpers based on decoded token roles', () => {
    expect(service.isManager()).toBe(false);
    expect(service.hasRole('ROLE_MANAGER')).toBe(false);

    service.login({ email: 'manager@gsb.fr', password: 'Password123!' }).subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    req.flush({ token: mockToken });

    expect(service.isManager()).toBe(true);
    expect(service.hasRole('ROLE_MANAGER')).toBe(true);
    expect(service.hasRole('ROLE_ADMIN')).toBe(false);
  });
});