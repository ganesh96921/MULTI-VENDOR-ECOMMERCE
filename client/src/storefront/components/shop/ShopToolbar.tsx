import { SlidersIcon } from '@/storefront/components/icons';
import type { SortKey } from '@/storefront/lib/catalog';

export interface ShopToolbarProps {
  total: number;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
}

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Most reviewed' },
  { value: 'discount', label: 'Biggest discount' },
];

export function ShopToolbar({
  total,
  sort,
  onSortChange,
  activeFilterCount,
  onOpenFilters,
}: ShopToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface-border bg-white px-4 py-3">
      <p className="text-sm text-slate-600">
        <span className="font-semibold text-slate-900">{total}</span>{' '}
        {total === 1 ? 'product' : 'products'}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenFilters}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-surface-border px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 lg:hidden"
        >
          <SlidersIcon className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 ? (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          ) : null}
        </button>

        <label className="inline-flex items-center gap-2 text-sm text-slate-600">
          <span className="hidden sm:inline">Sort by</span>
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value as SortKey)}
            aria-label="Sort products"
            className="h-9 rounded-lg border border-surface-border bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
