import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError';
import { isProduction } from '../config/env';
import { logger } from '../utils/logger';

interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/** Maps any thrown value onto an {@link AppError} we know how to serialise. */
const normalizeError = (error: unknown): AppError => {
  if (error instanceof AppError) return error;

  if (error instanceof ZodError) {
    return new AppError('Validation failed', 400, 'VALIDATION_ERROR', error.flatten().fieldErrors);
  }

  if (error instanceof Error) {
    return new AppError(
      isProduction ? 'Internal server error' : error.message,
      500,
      'INTERNAL_ERROR',
    );
  }

  return new AppError('Internal server error', 500, 'INTERNAL_ERROR');
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.originalUrl} not found` },
  } satisfies ErrorBody);
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (error: unknown, req: Request, res: Response, _next: NextFunction): void => {
  const appError = normalizeError(error);

  if (appError.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -> ${appError.message}`, {
      stack: error instanceof Error ? error.stack : undefined,
    });
  }

  const body: ErrorBody = {
    error: {
      code: appError.code,
      message: appError.message,
      ...(appError.details !== undefined ? { details: appError.details } : {}),
    },
  };

  res.status(appError.statusCode).json(body);
};
