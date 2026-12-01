import { Role } from './role.model';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  roles?: Role[];
}

export interface RegisterResponse {
  id: string;
  email: string;
  roles: Role[];
  isActive?: boolean;
}

export interface DecodedToken {
  username: string;
  roles: Role[];
  exp: number;
  iat: number;
}