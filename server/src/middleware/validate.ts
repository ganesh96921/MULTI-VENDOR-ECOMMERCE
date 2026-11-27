import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';
import { ValidationError } from '../errors/AppError';

export type RequestPart = 'body' | 'query' | 'params';

/**
 * Validates and coerces one part of the request against a Zod schema, then
 * replaces it with the parsed value so downstream handlers work with typed,
 * trusted data.
 *
 * `Object.defineProperty` is used instead of plain assignment because Express
 * exposes `req.query` as a getter-only accessor.
 */
export const validate =
  (schema: ZodTypeAny, part: RequestPart = 'body') =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[part]);
      Object.defineProperty(req, part, {
        value: parsed,
        writable: true,
        configurable: true,
        enumerable: true,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(new ValidationError('Validation failed', error.flatten().fieldErrors));
        return;
      }
      next(error);
    }
  };
