import { Link } from 'react-router-dom';
import type { Vendor } from '@/storefront/types';
import { generatedImage } from '@/storefront/lib/images';
import { CheckBadgeIcon } from '@/storefront/components/icons';
import { SectionHeading } from './SectionHeading';
import { StarRating } from './StarRating';

export interface FeaturedVendorsProps {
  vendors: Vendor[];
  loading?: boolean;
}

const scrollRowClasses =
  '-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

function formatCount(value: number): string {
  if (value < 1000) return String(value);
  const compact = (value / 1000).toFixed(1).replace(/\.0$/, '');
  return `${compact}K`;
}

function VendorCard({ vendor }: { vendor: Vendor }) {
  return (
    <article className="group flex w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-surface-border bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="h-24 overflow-hidden bg-surface-muted">
        <img
          src={generatedImage(vendor.bannerPrompt, 'landscape_4_3')}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="-mt-10 flex items-end gap-3">
          <img
            src={generatedImage(vendor.logoPrompt)}
            alt={`${vendor.name} logo`}
            loading="lazy"
            className="h-14 w-14 rounded-xl border-2 border-white bg-white object-cover shadow-card"
          />
          <div className="pb-0.5">
            <div className="flex items-center gap-1">
              <h3 className="text-sm font-bold text-slate-900">{vendor.name}</h3>
              {vendor.verified ? <CheckBadgeIcon className="h-4 w-4 text-brand-600" /> : null}
            </div>
            <p className="text-xs text-slate-500">{vendor.location}</p>
          </div>
        </div>

        <p className="line-clamp-1 text-xs text-slate-500">{vendor.tagline}</p>

        <div className="flex items-center gap-1.5">
          <StarRating value={vendor.rating} />
          <span className="text-xs font-semibold text-slate-700">{vendor.rating.toFixed(1)}</span>
          <span className="text-xs text-slate-400">({vendor.reviewCount.toLocaleString('en-US')})</span>
        </div>

        <div className="grid grid-cols-3 gap-2 border-y border-surface-border py-2.5 text-center">
          <div>
            <p className="text-sm font-bold text-slate-900">{formatCount(vendor.followersCount)}</p>
            <p className="text-[11px] text-slate-500">Followers</p>
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-600">{vendor.positiveFeedbackPct}%</p>
            <p className="text-[11px] text-slate-500">Positive</p>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">{formatCount(vendor.productCount)}</p>
            <p className="text-[11px] text-slate-500">Products</p>
          </div>
        </div>

        <Link
          to={`/vendor/${vendor.slug}`}
          className="mt-auto inline-flex h-10 w-full items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
        >
          Visit Store
        </Link>
      </div>
    </article>
  );
}

function VendorCardSkeleton() {
  return (
    <div className="w-[280px] shrink-0 overflow-hidden rounded-2xl border border-surface-border bg-white">
      <div className="relative h-24 overflow-hidden bg-slate-100">
        <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      </div>
      <div className="space-y-3 p-4">
        <div className="h-14 w-14 -translate-y-8 animate-pulse rounded-xl bg-slate-200" />
        <div className="h-4 w-3/4 animate-pulse rounded-full bg-slate-200" />
        <div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-200" />
        <div className="h-14 w-full animate-pulse rounded-lg bg-slate-200" />
        <div className="h-10 w-full animate-pulse rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

export function FeaturedVendors({ vendors, loading = false }: FeaturedVendorsProps) {
  return (
    <section aria-label="Featured stores">
      <SectionHeading
        title="Featured stores"
        subtitle="Trusted vendors loved by shoppers"
        viewAllHref="/shop"
        viewAllLabel="Browse all products"
      />
      <div className={scrollRowClasses}>
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <VendorCardSkeleton key={index} />)
          : vendors.map((vendor) => <VendorCard key={vendor.id} vendor={vendor} />)}
      </div>
    </section>
  );
}
