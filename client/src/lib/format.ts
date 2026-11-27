import type { Sku } from '@/types';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) {
    return '—';
  }
  return currencyFormatter.format(value);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) {
    return '—';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return dateFormatter.format(date);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) {
    return '—';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return dateTimeFormatter.format(date);
}

/** Human readable price range across a product's SKUs, or "—" when there are none. */
export function formatPriceRange(skus: Sku[]): string {
  if (!skus || skus.length === 0) {
    return '—';
  }
  const prices = skus.map((sku) => sku.price).filter((price) => Number.isFinite(price));
  if (prices.length === 0) {
    return '—';
  }
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) {
    return formatCurrency(min);
  }
  return `${formatCurrency(min)} – ${formatCurrency(max)}`;
}

/** Renders an arbitrary SKU attributes object as a compact string. */
export function formatAttributes(attributes: Record<string, unknown>): string {
  const entries = Object.entries(attributes ?? {});
  if (entries.length === 0) {
    return '—';
  }
  return entries.map(([key, value]) => `${key}: ${String(value)}`).join(', ');
}
