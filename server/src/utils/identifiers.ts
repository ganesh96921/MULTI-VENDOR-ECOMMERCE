import { randomInt } from 'node:crypto';

/** Alphabet for human-friendly order numbers (no ambiguous 0/O/1/I). */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a customer-facing order number in the same shape used across the
 * marketplace UI, e.g. `MKT-8K2M4Q7P`.
 */
export const generateOrderNumber = (): string => {
  let suffix = '';
  for (let index = 0; index < 8; index += 1) {
    suffix += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return `MKT-${suffix}`;
};

/** Generates a short human-readable tracking reference per vendor shipment. */
export const generateTrackingNumber = (vendorId: string): string => {
  const prefix = vendorId.replace(/^v-/, '').slice(0, 6).toUpperCase();
  return `${prefix}-${randomInt(100000, 999999)}`;
};
