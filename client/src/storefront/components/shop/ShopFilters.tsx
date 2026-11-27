import { getCategories, getFeaturedVendors } from '@/storefront/data';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import type { ShopQueryState } from '@/storefront/hooks/useShopQuery';
import { cn } from '@/lib/cn';

export interface ShopFiltersProps {
  state: ShopQueryState;
  onChange: (patch: Partial<ShopQueryState>) => void;
  onReset: () => void;
  /** Hide the category picker on the category & vendor pages where it is fixed. */
  hideCategory?: boolean;
}

const RATING_OPTIONS = [
  { value: 4, label: '4★ & up' },
  { value: 3, label: '3★ & up' },
  { value: 2, label: '2★ & up' },
];

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-surface-border py-4 last:border-b-0">
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
      {children}
    </div>
  );
}

export function ShopFilters({ state, onChange, onReset, hideCategory = false }: ShopFiltersProps) {
  // Re-read on live catalog updates so API-backed categories & vendors appear.
  useLiveCatalog();
  const categories = getCategories();
  const vendors = getFeaturedVendors();

  const toggleVendor = (vendorId: string) => {
    const next = state.vendors.includes(vendorId)
      ? state.vendors.filter((id) => id !== vendorId)
      : [...state.vendors, vendorId];
    onChange({ vendors: next });
  };

  return (
    <div className="rounded-xl border border-surface-border bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-semibold text-brand-600 transition hover:text-brand-700 focus:outline-none focus-visible:underline"
        >
          Clear all
        </button>
      </div>

      {!hideCategory ? (
        <FilterSection title="Category">
          <select
            value={state.category}
            onChange={(event) => onChange({ category: event.target.value })}
            aria-label="Filter by category"
            className="h-10 w-full rounded-lg border border-surface-border bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </FilterSection>
      ) : null}

      <FilterSection title="Price">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Min"
            aria-label="Minimum price"
            value={state.minPrice ?? ''}
            onChange={(event) =>
              onChange({ minPrice: event.target.value === '' ? undefined : Number(event.target.value) })
            }
            className="h-10 w-full rounded-lg border border-surface-border bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <span className="text-slate-400">—</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Max"
            aria-label="Maximum price"
            value={state.maxPrice ?? ''}
            onChange={(event) =>
              onChange({ maxPrice: event.target.value === '' ? undefined : Number(event.target.value) })
            }
            className="h-10 w-full rounded-lg border border-surface-border bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </FilterSection>

      <FilterSection title="Customer rating">
        <ul className="space-y-1.5">
          {RATING_OPTIONS.map((option) => (
            <li key={option.value}>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="minRating"
                  checked={state.minRating === option.value}
                  onChange={() => onChange({ minRating: option.value })}
                  className="h-4 w-4 accent-brand-600"
                />
                {option.label}
              </label>
            </li>
          ))}
          {state.minRating !== undefined ? (
            <li>
              <button
                type="button"
                onClick={() => onChange({ minRating: undefined })}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Any rating
              </button>
            </li>
          ) : null}
        </ul>
      </FilterSection>

      <FilterSection title="Vendors">
        <ul className="space-y-1.5">
          {vendors.map((vendor) => (
            <li key={vendor.id}>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={state.vendors.includes(vendor.id)}
                  onChange={() => toggleVendor(vendor.id)}
                  className={cn('h-4 w-4 rounded border-surface-border accent-brand-600')}
                />
                <span className="truncate">{vendor.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </FilterSection>
    </div>
  );
}
