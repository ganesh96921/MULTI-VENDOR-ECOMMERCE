import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/AppError';
import { verifySessionToken } from '../utils/tokens';
import type { AuthUserDto } from '../modules/auth/auth.types';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Populated by {@link authenticate} from the bearer session token. */
      auth?: AuthUserDto;
    }
  }
}

/**
 * Guards routes behind a valid bearer token. On success the minimal identity
 * (id + phone) is attached to `req.auth`; handlers hydrate the rest if needed.
 */
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.header('authorization');
  const token = header && header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : undefined;

  if (!token) {
    next(new UnauthorizedError());
    return;
  }

  try {
    const payload = verifySessionToken(token);
    req.auth = { id: payload.sub, phone: payload.phone, name: null, email: null };
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired session'));
  }
};
