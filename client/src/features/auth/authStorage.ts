import type { AuthSession } from '@/storefront/types';

/** localStorage key holding the persisted phone+OTP session. */
export const AUTH_STORAGE_KEY = 'marketly.auth';

function isSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AuthSession>;
  return typeof candidate.token === 'string' && typeof candidate.user?.id === 'number';
}

/** Reads the persisted session, or null when absent/corrupt. */
export function readStoredAuth(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Bearer token for authenticated requests, read outside of React. */
export function readStoredToken(): string | null {
  return readStoredAuth()?.token ?? null;
}

export function writeStoredAuth(session: AuthSession): void {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable (private mode) - session stays in memory only */
  }
}

export function clearStoredAuth(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
