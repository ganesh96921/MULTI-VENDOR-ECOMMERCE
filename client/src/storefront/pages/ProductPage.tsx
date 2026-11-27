import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { discountPercent, getProductBySlug, getRelatedProducts, getVendorById } from '@/storefront/data';
import { getProductReviews, getRatingBreakdown } from '@/storefront/data/reviews';
import { generatedImage } from '@/storefront/lib/images';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { formatCurrency, formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { addToCart } from '@/features/cart/cartSlice';
import { isInWishlist, toggleWishlist } from '@/features/wishlist/wishlistSlice';
import { ProductGrid } from '@/storefront/components/home/ProductGrid';
import { StarRating } from '@/storefront/components/home/StarRating';
import { SectionHeading } from '@/storefront/components/home/SectionHeading';
import {
  CheckBadgeIcon,
  CheckCircleIcon,
  CheckIcon,
  HeartIcon,
  MapPinIcon,
  MinusIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  StoreIcon,
  TruckIcon,
} from '@/storefront/components/icons';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  // Subscribe to live catalog updates so API-backed products resolve here.
  useLiveCatalog();

  const product = slug ? getProductBySlug(slug) : undefined;
  const vendor = product ? getVendorById(product.vendorId) : undefined;
  const wished = useAppSelector((state) => (product ? isInWishlist(state, product.id) : false));

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const galleryPrompts = useMemo(() => {
    if (!product) return [];
    return [
      product.imagePrompt,
      `${product.imagePrompt}, alternate angle view`,
      `${product.imagePrompt}, close-up detail shot`,
      `${product.imagePrompt}, lifestyle in-use scene`,
    ];
  }, [product]);

  const reviews = useMemo(() => (product ? getProductReviews(product.id, 4) : []), [product]);
  const breakdown = useMemo(
    () => (product ? getRatingBreakdown(product.rating) : []),
    [product],
  );
  const related = useMemo(() => (product ? getRelatedProducts(product, 4) : []), [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          The product you’re looking for may have been removed or the link is incorrect.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Browse all products
        </Link>
      </div>
    );
  }

  const discount = discountPercent(product);
  const image = generatedImage(product.imagePrompt, 'square_hd');

  const addItem = () => {
    dispatch(
      addToCart({
        productId: product.id,
        title: product.title,
        price: product.price,
        image,
        vendorId: product.vendorId,
        vendorName: vendor?.name ?? 'Marketly',
        quantity,
      }),
    );
  };

  const handleAddToCart = () => {
    addItem();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  const handleBuyNow = () => {
    addItem();
    navigate('/checkout');
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
        <Link to="/" className="transition hover:text-brand-700">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link to={`/category/${product.categorySlug}`} className="transition hover:text-brand-700">
          {product.categorySlug.replace(/-/g, ' ')}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-slate-700">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Gallery + details */}
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-[88px_1fr]">
            <div className="order-2 flex gap-3 sm:order-1 sm:flex-col">
              {galleryPrompts.map((prompt, index) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                  className={cn(
                    'h-20 w-16 overflow-hidden rounded-lg border-2 bg-white transition sm:h-20 sm:w-full',
                    index === activeImage ? 'border-brand-600' : 'border-surface-border hover:border-brand-300',
                  )}
                >
                  <img
                    src={generatedImage(prompt)}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>

            <div className="order-1 relative overflow-hidden rounded-2xl border border-surface-border bg-white sm:order-2">
              <img
                src={generatedImage(galleryPrompts[activeImage], 'square_hd')}
                alt={product.title}
                className="aspect-square w-full object-cover"
              />
              {discount > 0 ? (
                <span className="absolute left-4 top-4 rounded-md bg-accent-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                  -{discount}%
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => dispatch(toggleWishlist(product.id))}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={wished}
                className={cn(
                  'absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-105',
                  wished ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500',
                )}
              >
                <HeartIcon filled={wished} className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-surface-border bg-white p-5">
            <h2 className="text-lg font-bold text-slate-900">Specifications</h2>
            <dl className="mt-4 divide-y divide-surface-border text-sm">
              {[
                ['Category', product.categorySlug.replace(/-/g, ' ')],
                ['Sold by', vendor?.name ?? 'Marketly'],
                ['Average rating', `${product.rating.toFixed(1)} / 5`],
                ['Reviews', product.reviewCount.toLocaleString('en-US')],
                ['Delivery', product.deliveryEstimate],
                ['Shipping', product.freeDelivery ? 'Free delivery' : 'Standard shipping applies'],
                ['Warranty', '1-year vendor warranty'],
                ['Returns', '30-day returns accepted'],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-2 gap-3 py-2.5">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-medium capitalize text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div id="reviews" className="rounded-2xl border border-surface-border bg-white p-5">
            <h2 className="text-lg font-bold text-slate-900">Customer reviews</h2>
            <div className="mt-4 flex flex-col gap-5 sm:flex-row">
              <div className="sm:w-56 sm:shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {product.rating.toFixed(1)}
                  </span>
                  <div>
                    <StarRating value={product.rating} />
                    <p className="text-xs text-slate-500">
                      {product.reviewCount.toLocaleString('en-US')} reviews
                    </p>
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {breakdown.map((row) => (
                    <li key={row.stars} className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="w-8 shrink-0">{row.stars}★</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <span
                          className="block h-full rounded-full bg-amber-400"
                          style={{ width: `${row.percent}%` }}
                        />
                      </span>
                      <span className="w-8 shrink-0 text-right">{row.percent}%</span>
                    </li>
                  ))}
                </ul>
              </div>

              <ul className="flex-1 space-y-4">
                {reviews.map((review) => (
                  <li key={review.id} className="border-t border-surface-border pt-4 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800">{review.author}</span>
                        {review.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircleIcon className="h-3.5 w-3.5" /> Verified
                          </span>
                        ) : null}
                      </div>
                      <span className="text-xs text-slate-400">{formatDate(review.date)}</span>
                    </div>
                    <div className="mt-1.5">
                      <StarRating value={review.rating} />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-800">{review.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{review.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky buy box */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-surface-border bg-white p-5">
            {product.badges && product.badges.length > 0 ? (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {product.badges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            ) : null}

            <h1 className="text-xl font-extrabold leading-tight text-slate-900">{product.title}</h1>

            <a href="#reviews" className="mt-2 inline-flex items-center gap-2">
              <StarRating value={product.rating} />
              <span className="text-sm font-semibold text-slate-700">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-slate-500">
                ({product.reviewCount.toLocaleString('en-US')})
              </span>
            </a>

            <div className="mt-4 flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatCurrency(product.price)}
              </span>
              {discount > 0 ? (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {formatCurrency(product.mrp)}
                  </span>
                  <span className="text-sm font-semibold text-emerald-600">{discount}% off</span>
                </>
              ) : null}
            </div>

            <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-slate-600">
              <TruckIcon className="h-4 w-4 text-slate-400" />
              {product.deliveryEstimate}
              {product.freeDelivery ? (
                <span className="font-semibold text-emerald-600">· Free delivery</span>
              ) : null}
            </p>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-sm font-medium text-slate-600">Quantity</span>
              <div className="inline-flex items-center rounded-lg border border-surface-border">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-l-lg text-slate-600 transition hover:bg-slate-100"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-slate-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-r-lg text-slate-600 transition hover:bg-slate-100"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className={cn(
                  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-bold text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300',
                  added ? 'bg-emerald-600' : 'bg-accent-500 hover:bg-accent-600',
                )}
              >
                {added ? (
                  <>
                    <CheckIcon className="h-5 w-5" /> Added to cart
                  </>
                ) : (
                  'Add to Cart'
                )}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
              >
                Buy Now
              </button>
            </div>

            <ul className="mt-4 grid gap-2 text-xs text-slate-500">
              <li className="flex items-center gap-2">
                <ShieldIcon className="h-4 w-4 text-brand-600" /> Secure payments · Buyer protection
              </li>
              <li className="flex items-center gap-2">
                <RefreshIcon className="h-4 w-4 text-brand-600" /> 30-day easy returns
              </li>
            </ul>
          </div>

          {vendor ? (
            <div className="rounded-2xl border border-surface-border bg-white p-5">
              <div className="flex items-center gap-3">
                <img
                  src={generatedImage(vendor.logoPrompt)}
                  alt={`${vendor.name} logo`}
                  className="h-12 w-12 rounded-xl border border-surface-border object-cover"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="truncate text-sm font-bold text-slate-900">{vendor.name}</p>
                    {vendor.verified ? <CheckBadgeIcon className="h-4 w-4 text-brand-600" /> : null}
                  </div>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPinIcon className="h-3.5 w-3.5" />
                    {vendor.location} · Since {vendor.sinceYear}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs">
                <span className="font-semibold text-slate-700">{vendor.rating.toFixed(1)}★</span>
                <span className="text-emerald-600">{vendor.positiveFeedbackPct}% positive</span>
                <span className="text-slate-500">
                  {vendor.reviewCount.toLocaleString('en-US')} reviews
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link
                  to={`/vendor/${vendor.slug}`}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-surface-border text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
                >
                  <StoreIcon className="h-4 w-4" /> Visit store
                </Link>
                <a
                  href={`mailto:support@${vendor.slug.replace(/-/g, '')}.example?subject=${encodeURIComponent(
                    `Question about ${product.title}`,
                  )}`}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
                >
                  Chat with seller
                </a>
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-12">
          <SectionHeading title="You might also like" subtitle="More picks from across the marketplace" />
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  );
}
