import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { SortKey } from '@/storefront/lib/catalog';

export interface ShopQueryState {
  q: string;
  category: string;
  vendors: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort: SortKey;
  page: number;
}

const SORT_KEYS: SortKey[] = ['relevance', 'price-asc', 'price-desc', 'rating', 'newest', 'discount'];
const DEFAULT_SORT: SortKey = 'relevance';

function parseNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Keeps the shop/filter state in the URL so the shop, category and vendor pages
 * are all deep-linkable and the browser back button works. `defaults` supplies
 * values that come from the route (e.g. a locked category) rather than the URL.
 */
export function useShopQuery(defaults: Partial<ShopQueryState> = {}) {
  const [params, setParams] = useSearchParams();
  const { q: defaultQ, category: defaultCategory, sort: defaultSort } = defaults;

  const state = useMemo<ShopQueryState>(() => {
    const sortParam = params.get('sort') as SortKey | null;
    return {
      q: params.get('q') ?? defaultQ ?? '',
      category: params.get('category') ?? defaultCategory ?? '',
      vendors: params.getAll('vendor'),
      minPrice: parseNumber(params.get('minPrice')),
      maxPrice: parseNumber(params.get('maxPrice')),
      minRating: parseNumber(params.get('minRating')),
      sort: sortParam && SORT_KEYS.includes(sortParam) ? sortParam : defaultSort ?? DEFAULT_SORT,
      page: Math.max(1, parseNumber(params.get('page')) ?? 1),
    };
  }, [params, defaultQ, defaultCategory, defaultSort]);

  const update = useCallback(
    (patch: Partial<ShopQueryState>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const setOrDelete = (key: string, value: string | number | undefined) => {
            if (value === undefined || value === '') next.delete(key);
            else next.set(key, String(value));
          };

          if ('q' in patch) setOrDelete('q', patch.q);
          if ('category' in patch) setOrDelete('category', patch.category);
          if ('vendors' in patch) {
            next.delete('vendor');
            (patch.vendors ?? []).forEach((vendor) => next.append('vendor', vendor));
          }
          if ('minPrice' in patch) setOrDelete('minPrice', patch.minPrice);
          if ('maxPrice' in patch) setOrDelete('maxPrice', patch.maxPrice);
          if ('minRating' in patch) setOrDelete('minRating', patch.minRating);
          if ('sort' in patch) setOrDelete('sort', patch.sort);

          if ('page' in patch) setOrDelete('page', patch.page === 1 ? undefined : patch.page);
          else next.delete('page');

          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const reset = useCallback(() => {
    setParams(
      (prev) => {
        const next = new URLSearchParams();
        const q = prev.get('q');
        if (q) next.set('q', q);
        if (defaultCategory) next.set('category', defaultCategory);
        return next;
      },
      { replace: true },
    );
  }, [setParams, defaultCategory]);

  return { state, update, reset };
}

/** Number of filters currently applied (excluding search + sort). */
export function countActiveFilters(state: ShopQueryState): number {
  return (
    (state.category ? 1 : 0) +
    state.vendors.length +
    (state.minPrice !== undefined || state.maxPrice !== undefined ? 1 : 0) +
    (state.minRating !== undefined ? 1 : 0)
  );
}
