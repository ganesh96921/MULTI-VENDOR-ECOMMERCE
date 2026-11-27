import type { ApiErrorBody } from '@/types';

/**
 * Extract a human-readable message from an unknown error.
 * Handles RTK Query `FetchBaseQueryError` objects whose `data` matches the
 * API contract `{ error: { code, message, details? } }`.
 */
export function getErrorMessage(error: unknown): string {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }

  if (typeof error === 'object') {
    const candidate = error as {
      status?: number | string;
      data?: unknown;
      message?: string;
    };

    const data = candidate.data;
    if (data && typeof data === 'object') {
      const body = data as Partial<ApiErrorBody> & { message?: string };
      if (body.error?.message) {
        return body.error.message;
      }
      if (typeof body.message === 'string' && body.message.length > 0) {
        return body.message;
      }
    }

    if (typeof data === 'string' && data.trim().length > 0) {
      return data;
    }

    if (typeof candidate.message === 'string' && candidate.message.length > 0) {
      return candidate.message;
    }

    if (candidate.status === 'FETCH_ERROR') {
      return 'Unable to reach the server. Is the API running?';
    }

    if (candidate.status !== undefined) {
      return `Request failed (${String(candidate.status)}).`;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}
