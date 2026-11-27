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
  // app.use(
  //   cors({
  //     origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
  //     credentials: true,
  //   }),
  // );
  app.use(
  cors({
    origin: env.CORS_ORIGIN === '*'
      ? true
      : env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  }),
);
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan(isProduction ? 'combined' : 'dev'));

  app.use('/api/v1', createApiRouter(controllers));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
