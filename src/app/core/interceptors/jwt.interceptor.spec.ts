import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { jwtInterceptor } from './jwt.interceptor';
import { Auth } from '../auth/auth';
import { environment } from '../../../environments/environment';

describe('jwtInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authStub: { token: ReturnType<typeof vi.fn>; logout: ReturnType<typeof vi.fn> };
  let routerStub: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    authStub = {
      token: vi.fn().mockReturnValue(null),
      logout: vi.fn(),
    };
    routerStub = {
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
        { provide: Auth, useValue: authStub },
        { provide: Router, useValue: routerStub },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should attach Authorization Bearer header when token exists', () => {
    authStub.token.mockReturnValue('my-jwt-token');

    http.get(`${environment.apiUrl}/employees`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/employees`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer my-jwt-token');
    req.flush([]);
  });

  it('should not attach Authorization header when token is null', () => {
    authStub.token.mockReturnValue(null);

    http.get(`${environment.apiUrl}/employees`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/employees`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('should logout, navigate to /login and rethrow error on 401 Unauthorized response', () => {
    authStub.token.mockReturnValue('expired-token');
    let capturedError: unknown;

    http.get(`${environment.apiUrl}/employees`).subscribe({
      next: () => {
        throw new Error('Expected HTTP call to fail with 401');
      },
      error: (err) => {
        capturedError = err;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/employees`);
    req.flush({ message: 'Expired JWT Token' }, { status: 401, statusText: 'Unauthorized' });

    expect(authStub.logout).toHaveBeenCalledOnce();
    expect(routerStub.navigate).toHaveBeenCalledWith(['/login']);
    expect(capturedError).toBeTruthy();
  });
});