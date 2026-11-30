import compression from 'compression';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isProduction } from './config/env';
import { controllers } from './container';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createApiRouter } from './routes';

export const createApp = (): Express => {
  const app = express();

  app.use(helmet());
  // CORS allow-list driven by CORS_ORIGIN (comma-separated). '*' opens it up.
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*'
        ? true
        : env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan(isProduction ? 'combined' : 'dev'));

  // Root health check (used by uptime monitors / deployment checks).
  app.get('/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Backend server is running',
      status: 'OK',
    });
  });

  app.use('/api/v1', createApiRouter(controllers));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
