import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategoryBySlug, getProductsByVendor, getVendorBySlug } from '@/storefront/data';
import { sortProducts } from '@/storefront/lib/catalog';
import type { SortKey } from '@/storefront/lib/catalog';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { generatedImage } from '@/storefront/lib/images';
import { cn } from '@/lib/cn';
import { ProductGrid } from '@/storefront/components/home/ProductGrid';
import { StarRating } from '@/storefront/components/home/StarRating';
import {
  CheckBadgeIcon,
  MapPinIcon,
  SearchIcon,
  StoreIcon,
  TagIcon,
} from '@/storefront/components/icons';

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'discount', label: 'Biggest discount' },
];

function formatCount(value: number): string {
  if (value < 1000) return String(value);
  return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
}

export function VendorPage() {
  const { slug } = useParams<{ slug: string }>();
  // Subscribe to live catalog updates so API-backed products resolve here.
  const catalog = useLiveCatalog();
  const vendor = slug ? getVendorBySlug(slug) : undefined;

  const [term, setTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sort, setSort] = useState<SortKey>('relevance');

  const vendorProducts = useMemo(
    () => (vendor ? getProductsByVendor(vendor.id) : []),
    [vendor, catalog],
  );

  const categoryTabs = useMemo(() => {
    const slugs = Array.from(new Set(vendorProducts.map((product) => product.categorySlug)));
    return slugs.map((categorySlug) => ({
      slug: categorySlug,
      name: getCategoryBySlug(categorySlug)?.name ?? categorySlug,
    }));
  }, [vendorProducts]);

  const visibleProducts = useMemo(() => {
    const query = term.trim().toLowerCase();
    const filtered = vendorProducts.filter((product) => {
      if (activeCategory !== 'all' && product.categorySlug !== activeCategory) return false;
      if (query && !product.title.toLowerCase().includes(query)) return false;
      return true;
    });
    return sortProducts(filtered, sort);
  }, [vendorProducts, term, activeCategory, sort]);

  if (!vendor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Store not found</h1>
        <p className="mt-2 text-sm text-slate-500">This vendor may no longer be on the marketplace.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Browse the marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
        <Link to="/" className="transition hover:text-brand-700">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link to="/shop" className="transition hover:text-brand-700">
          Stores
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-slate-700">{vendor.name}</span>
      </nav>

      <div className="overflow-hidden rounded-2xl border border-surface-border bg-white">
        <div className="relative h-40 sm:h-52">
          <img
            src={generatedImage(vendor.bannerPrompt, 'landscape_16_9')}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
        </div>

        <div className="relative px-5 pb-5">
          <div className="-mt-10 flex flex-wrap items-end gap-4">
            <img
              src={generatedImage(vendor.logoPrompt)}
              alt={`${vendor.name} logo`}
              className="h-20 w-20 rounded-2xl border-4 border-white bg-white object-cover shadow-card"
            />
            <div className="pb-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  {vendor.name}
                </h1>
                {vendor.verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                    <CheckBadgeIcon className="h-3.5 w-3.5 text-brand-600" /> Verified
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-sm text-slate-500">{vendor.tagline}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPinIcon className="h-3.5 w-3.5" />
                {vendor.location} · Selling since {vendor.sinceYear}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-surface-border pt-4 sm:grid-cols-4">
            <div>
              <div className="flex items-center gap-1.5">
                <StarRating value={vendor.rating} />
                <span className="text-sm font-bold text-slate-900">{vendor.rating.toFixed(1)}</span>
              </div>
              <p className="text-xs text-slate-500">
                {vendor.reviewCount.toLocaleString('en-US')} reviews
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-600">{vendor.positiveFeedbackPct}%</p>
              <p className="text-xs text-slate-500">Positive feedback</p>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{formatCount(vendor.followersCount)}</p>
              <p className="text-xs text-slate-500">Followers</p>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{vendorProducts.length}</p>
              <p className="text-xs text-slate-500">Products listed</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-surface-border bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder={`Search in ${vendor.name}`}
            aria-label="Search this store"
            className="h-10 w-full rounded-lg border border-surface-border bg-white pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-600">
          <span className="hidden sm:inline">Sort by</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            aria-label="Sort store products"
            className="h-10 rounded-lg border border-surface-border bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
            activeCategory === 'all'
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-surface-border bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700',
          )}
        >
          <StoreIcon className="h-4 w-4" /> All products
        </button>
        {categoryTabs.map((tab) => (
          <button
            key={tab.slug}
            type="button"
            onClick={() => setActiveCategory(tab.slug)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold capitalize transition',
              activeCategory === tab.slug
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-surface-border bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700',
            )}
          >
            <TagIcon className="h-4 w-4" /> {tab.name}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-surface-border bg-white px-8 py-16 text-center">
            <p className="text-base font-semibold text-slate-800">No products found in this store</p>
            <p className="text-sm text-slate-500">Try a different search term or category.</p>
          </div>
        ) : (
          <ProductGrid products={visibleProducts} />
        )}
      </div>
    </div>
  );
}
