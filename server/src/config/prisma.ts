import { PrismaClient } from '@prisma/client';
import { isProduction } from './env';

/**
 * Single shared Prisma client. `log` is tuned per environment so production
 * only surfaces errors while local development shows warnings.
 */
export const prisma = new PrismaClient({
  log: isProduction ? ['error'] : ['warn', 'error'],
});
