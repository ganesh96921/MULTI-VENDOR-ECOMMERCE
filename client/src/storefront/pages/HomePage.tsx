import {
  getBanners,
  getCategories,
  getFeaturedProducts,
  getFeaturedVendors,
  getPromoCards,
  getTrendingProducts,
} from '@/storefront/data';
import { useSimulatedLoading } from '@/storefront/hooks/useSimulatedLoading';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { HeroCarousel } from '@/storefront/components/home/HeroCarousel';
import { TrustStrip } from '@/storefront/components/home/TrustStrip';
import { CategoryPills } from '@/storefront/components/home/CategoryPills';
import { SectionHeading } from '@/storefront/components/home/SectionHeading';
import { ProductGrid } from '@/storefront/components/home/ProductGrid';
import { FeaturedVendors } from '@/storefront/components/home/FeaturedVendors';
import { ArrowRightIcon } from '@/storefront/components/icons';

function HeroSkeleton() {
  const shimmer =
    'absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent';
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-200 sm:aspect-[16/9]">
        <span className={shimmer} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-200 lg:aspect-[16/9]"
          >
            <span className={shimmer} />
          </div>
        ))}
      </div>
    </div>
  );
}

function NewsletterBand() {
  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 px-6 py-10 sm:px-10 lg:py-12">
      <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl text-white">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Get deals before they sell out
          </h2>
          <p className="mt-2 text-sm text-white/85">
            Join 120,000+ shoppers for early access to drops, exclusive coupons and price alerts.
          </p>
        </div>
        <form
          onSubmit={(event) => event.preventDefault()}
          className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            placeholder="Enter your email"
            aria-label="Email address"
            className="h-11 w-full rounded-lg border border-white/20 bg-white/95 px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-white/70"
          />
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-500 px-5 text-sm font-semibold text-white transition hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            Subscribe
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

export function HomePage() {
  const loading = useSimulatedLoading(600);
  // Subscribe to live catalog updates so API-backed products appear immediately.
  useLiveCatalog();
  const banners = getBanners();
  const promoCards = getPromoCards();
  const categories = getCategories();
  const deals = getFeaturedProducts().slice(0, 8);
  const trending = getTrendingProducts(8);
  const vendors = getFeaturedVendors();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section aria-label="Promotions">
        {loading ? (
          <HeroSkeleton />
        ) : (
          <div className="animate-fade-in">
            <HeroCarousel slides={banners} promoCards={promoCards} />
          </div>
        )}
      </section>

      <TrustStrip />

      <section aria-label="Shop by category">
        <SectionHeading
          title="Shop by category"
          subtitle="Browse the departments shoppers love most"
          viewAllHref="/"
        />
        <CategoryPills categories={categories} loading={loading} />
      </section>

      <section aria-label="Deals of the day">
        <SectionHeading
          title="Deals of the Day"
          subtitle="Limited-time prices from verified sellers — ends tonight"
          viewAllHref="/"
        />
        <ProductGrid products={deals} loading={loading} skeletonCount={8} />
      </section>

      <section aria-label="Trending near you">
        <SectionHeading
          title="Trending near you"
          subtitle="Top-rated picks shoppers are loving right now"
          viewAllHref="/"
        />
        <ProductGrid products={trending} loading={loading} skeletonCount={8} />
      </section>

      <FeaturedVendors vendors={vendors} loading={loading} />

      <NewsletterBand />
    </div>
  );
}
