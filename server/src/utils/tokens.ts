import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { AuthTokenPayload } from '../modules/auth/auth.types';

export const signSessionToken = (payload: AuthTokenPayload): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as unknown as jwt.SignOptions);

export const verifySessionToken = (token: string): AuthTokenPayload =>
  jwt.verify(token, env.JWT_SECRET) as unknown as AuthTokenPayload;

/** Short-lived token proving an OTP was verified for a password reset. */
export interface ResetTokenPayload {
  sub: number;
  purpose: 'reset';
}

export const signResetToken = (sub: number): string =>
  jwt.sign({ sub, purpose: 'reset' } satisfies ResetTokenPayload, env.JWT_SECRET, { expiresIn: '10m' });

export const verifyResetToken = (token: string): number => {
  const payload = jwt.verify(token, env.JWT_SECRET) as unknown as ResetTokenPayload;
  if (payload.purpose !== 'reset' || typeof payload.sub !== 'number') {
    throw new Error('Invalid reset token');
  }
  return payload.sub;
};
