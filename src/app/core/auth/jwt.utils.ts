import { DecodedToken } from '../models/auth.model';

export function decodeJwt(token: string): DecodedToken | null {
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64)) as DecodedToken;

    return isTokenExpired(decoded) ? null : decoded;
  } catch {
    return null;
  }
}

export function isTokenExpired(decoded: DecodedToken): boolean {
  return Boolean(decoded.exp && decoded.exp * 1000 <= Date.now());
}