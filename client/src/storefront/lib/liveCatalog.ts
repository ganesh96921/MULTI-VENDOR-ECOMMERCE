import { useSyncExternalStore } from 'react';
import type { Category, Product, Vendor } from '@/storefront/types';

export interface LiveCatalog {
  products: Product[];
  categories: Category[];
  vendors: Vendor[];
}

const EMPTY: LiveCatalog = { products: [], categories: [], vendors: [] };

/**
 * Module-level store holding catalog rows that come from the API (products
 * created in the seller console). The storefront data helpers read from here so
 * live, database-backed products sit alongside the bundled demo catalog.
 *
 * Components subscribe via `useLiveCatalog()` so a product added in the admin
 * console shows up on the storefront without a full page reload.
 */
let state: LiveCatalog = EMPTY;
const listeners = new Set<() => void>();

export function getLiveCatalog(): LiveCatalog {
  return state;
}

export function setLiveCatalog(next: Partial<LiveCatalog>): void {
  state = { ...EMPTY, ...state, ...next };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): LiveCatalog {
  return state;
}

/** Subscribes the calling component to live catalog updates. */
export function useLiveCatalog(): LiveCatalog {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
