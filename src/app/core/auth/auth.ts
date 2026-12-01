import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
} from '../models/auth.model';
import { Role } from '../models/role.model';
import { decodeJwt } from './jwt.utils';

const TOKEN_KEY = 'gsb_token';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly _token = signal<string | null>(this.readStoredToken());

  readonly token = this._token.asReadonly();
  readonly currentUser = computed(() => {
    const raw = this._token();
    return raw ? decodeJwt(raw) : null;
  });
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isManager = computed(() => this.hasRole('ROLE_MANAGER'));

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, credentials)
      .pipe(tap(({ token }) => this.setSession(token)));
  }

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, payload);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
  }

  hasRole(role: Role): boolean {
    return this.currentUser()?.roles.includes(role) ?? false;
  }

  private setSession(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this._token.set(token);
  }

  private readStoredToken(): string | null {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored || !decodeJwt(stored)) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return stored;
  }
}