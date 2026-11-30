import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategoryBySlug } from '@/storefront/data';
import { formatCurrency } from '@/lib/format';
import { DEFAULT_PAGE_SIZE, priceBounds, queryProducts } from '@/storefront/lib/catalog';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { countActiveFilters, useShopQuery } from '@/storefront/hooks/useShopQuery';
import { useSimulatedLoading } from '@/storefront/hooks/useSimulatedLoading';
import { ShopFilters } from '@/storefront/components/shop/ShopFilters';
import { ShopToolbar } from '@/storefront/components/shop/ShopToolbar';
import { Pagination } from '@/storefront/components/shop/Pagination';
import { ProductGrid } from '@/storefront/components/home/ProductGrid';
import { CloseIcon, SearchOffIcon } from '@/storefront/components/icons';

export interface ShopPageProps {
  /** When set (category route), the category filter is locked to this slug. */
  categorySlug?: string;
}

export function ShopPage({ categorySlug }: ShopPageProps) {
  const defaults = useMemo(() => ({ category: categorySlug ?? '' }), [categorySlug]);
  const { state, update, reset } = useShopQuery(defaults);
  const loading = useSimulatedLoading(400);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Subscribe to live catalog updates so API-backed products appear immediately.
  const catalog = useLiveCatalog();

  const bounds = useMemo(() => priceBounds(), [catalog]);
  const activeCount = countActiveFilters(state);

  const result = useMemo(
    () =>
      queryProducts({
        q: state.q,
        category: state.category,
        vendorIds: state.vendors,
        minPrice: state.minPrice,
        maxPrice: state.maxPrice,
        minRating: state.minRating,
        sort: state.sort,
        page: state.page,
        pageSize: DEFAULT_PAGE_SIZE,
      }),
    [state, catalog],
  );

  const category = state.category ? getCategoryBySlug(state.category) : undefined;
  const heading = category ? category.name : 'All products';

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
        <Link to="/" className="transition hover:text-brand-700">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-slate-700">{category ? 'Category' : 'Shop'}</span>
        {category ? (
          <>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-slate-700">{category.name}</span>
          </>
        ) : null}
      </nav>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {state.q ? `Results for “${state.q}” · ` : ''}
            Curated from verified vendors across the marketplace.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <ShopFilters
              state={state}
              onChange={update}
              onReset={reset}
              hideCategory={Boolean(categorySlug)}
            />
            <p className="mt-3 px-1 text-xs text-slate-400">
              Prices range from {formatCurrency(bounds.min)} to {formatCurrency(bounds.max)}.
            </p>
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <ShopToolbar
            total={result.total}
            sort={state.sort}
            onSortChange={(sort) => update({ sort })}
            activeFilterCount={activeCount}
            onOpenFilters={() => setFiltersOpen(true)}
          />

          {loading ? (
            <ProductGrid products={[]} loading skeletonCount={DEFAULT_PAGE_SIZE} />
          ) : result.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-surface-border bg-white px-8 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-slate-400">
                <SearchOffIcon className="h-8 w-8" />
              </span>
              <div>
                <p className="text-base font-semibold text-slate-800">No products match your filters</p>
                <p className="mt-1 text-sm text-slate-500">
                  Try widening the price range or clearing some filters.
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <ProductGrid products={result.items} />
              <div className="pt-2">
                <Pagination
                  page={result.page}
                  pageCount={result.pageCount}
                  onChange={(page) => update({ page })}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="presentation">
          <div
            className="absolute inset-0 animate-fade-in bg-slate-900/50"
            onMouseDown={() => setFiltersOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="relative ml-auto flex h-full w-full max-w-sm animate-drawer-in flex-col bg-surface-muted"
          >
            <div className="flex items-center justify-between border-b border-surface-border bg-white px-4 py-3">
              <h2 className="text-base font-bold text-slate-900">Filters</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <ShopFilters
                state={state}
                onChange={update}
                onReset={reset}
                hideCategory={Boolean(categorySlug)}
              />
            </div>
            <div className="border-t border-surface-border bg-white p-4">
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Show {result.total} results
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
