import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { logger } from './utils/logger';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`API ready at http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
});

const shutdown = (signal: NodeJS.Signals): void => {
  logger.info(`${signal} received - shutting down gracefully`);
  server.close(() => {
    void prisma.$disconnect().finally(() => process.exit(0));
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
