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
const LAST_REGISTERED_ID_KEY = 'gsb_last_registered_id';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly _token = signal<string | null>(this.readStoredToken());
  private readonly _lastRegisteredAccountId = signal<string>(
    localStorage.getItem(LAST_REGISTERED_ID_KEY) ?? ''
  );

  readonly token = this._token.asReadonly();
  readonly lastRegisteredAccountId = this._lastRegisteredAccountId.asReadonly();

  readonly currentUser = computed(() => {
    const raw = this._token();
    return raw ? decodeJwt(raw) : null;
  });

  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isAdmin = computed(() => this.hasRole('ROLE_ADMIN'));
  readonly isManager = computed(
    () => this.hasRole('ROLE_ADMIN') || this.hasRole('ROLE_MANAGER')
  );

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, credentials)
      .pipe(tap(({ token }) => this.setSession(token)));
  }

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, payload).pipe(
      tap((res) => {
        if (res?.id) {
          localStorage.setItem(LAST_REGISTERED_ID_KEY, res.id);
          this._lastRegisteredAccountId.set(res.id);
        }
      })
    );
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