const format = (level: string, message: string, meta?: unknown): string => {
  const timestamp = new Date().toISOString();
  const suffix = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] ${level.toUpperCase()} ${message}${suffix}`;
};

/**
 * Minimal structured logger. Kept dependency-free on purpose; swap for
 * pino/winston later without touching call sites.
 */
export const logger = {
  info: (message: string, meta?: unknown): void => console.log(format('info', message, meta)),
  warn: (message: string, meta?: unknown): void => console.warn(format('warn', message, meta)),
  error: (message: string, meta?: unknown): void => console.error(format('error', message, meta)),
  debug: (message: string, meta?: unknown): void => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(format('debug', message, meta));
    }
  },
};
