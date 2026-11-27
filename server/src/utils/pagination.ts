import { ValidationError } from '../errors/AppError';

/** Keyset (cursor) pagination cursor: the ordering tuple of the last row. */
export interface Cursor {
  id: number;
  createdAt: string;
}

export interface Page<T> {
  data: T[];
  pagination: {
    hasMore: boolean;
    nextCursor: string | null;
    count: number;
  };
}

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const encodeCursor = (cursor: Cursor): string =>
  Buffer.from(JSON.stringify(cursor)).toString('base64url');

export const decodeCursor = (raw: string): Cursor => {
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as Partial<Cursor>;
    if (typeof parsed.id !== 'number' || typeof parsed.createdAt !== 'string') {
      throw new Error('malformed cursor');
    }
    return { id: parsed.id, createdAt: parsed.createdAt };
  } catch {
    throw new ValidationError('Invalid pagination cursor');
  }
};

/**
 * Converts raw rows (fetched with `take: size + 1`) into a page, deriving the
 * next cursor from the last row that is actually returned to the client.
 */
export const toPage = <T extends { id: number; createdAt: Date }>(rows: T[], size: number): Page<T> => {
  const hasMore = rows.length > size;
  const data = hasMore ? rows.slice(0, size) : rows;
  const last = data[data.length - 1];

  return {
    data,
    pagination: {
      hasMore,
      count: data.length,
      nextCursor:
        hasMore && last ? encodeCursor({ id: last.id, createdAt: last.createdAt.toISOString() }) : null,
    },
  };
};
