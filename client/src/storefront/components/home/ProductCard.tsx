import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product, Vendor } from '@/storefront/types';
import { discountPercent } from '@/storefront/data';
import { generatedImage } from '@/storefront/lib/images';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { addToCart } from '@/features/cart/cartSlice';
import { isInWishlist, toggleWishlist } from '@/features/wishlist/wishlistSlice';
import { CheckBadgeIcon, CheckIcon, HeartIcon, TruckIcon } from '@/storefront/components/icons';
import { StarRating } from './StarRating';

export interface ProductCardProps {
  product: Product;
  vendor?: Vendor;
}

export function ProductCard({ product, vendor }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const wished = useAppSelector((state) => isInWishlist(state, product.id));
  const [added, setAdded] = useState(false);
  const discount = discountPercent(product);
  const image = generatedImage(product.imagePrompt);

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        productId: product.id,
        title: product.title,
        price: product.price,
        image,
        vendorId: product.vendorId,
        vendorName: vendor?.name ?? 'Marketly',
        quantity: 1,
      }),
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-xl border border-surface-border bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2"
    >
      <div className="relative aspect-square overflow-hidden bg-surface-muted">
        <Link to={`/product/${product.slug}`} aria-label={`View details for ${product.title}`} className="block h-full w-full">
          <img
            src={image}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {discount > 0 ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-accent-500 px-2 py-0.5 text-xs font-bold text-white shadow-sm">
            -{discount}%
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => dispatch(toggleWishlist(product.id))}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wished}
          className={cn(
            'absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
            wished ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500',
          )}
        >
          <HeartIcon filled={wished} className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.badges && product.badges.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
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

        <Link to={`/product/${product.slug}`} className="focus:outline-none">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 transition hover:text-brand-700">
            {product.title}
          </h3>
        </Link>

        <div className="flex items-center gap-2">
          <StarRating value={product.rating} />
          <span className="text-xs font-medium text-slate-500">
            ({product.reviewCount.toLocaleString('en-US')})
          </span>
        </div>

        {vendor ? (
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
            by {vendor.name}
            {vendor.verified ? <CheckBadgeIcon className="h-3.5 w-3.5 text-brand-600" /> : null}
          </span>
        ) : null}

        <div className="mt-auto space-y-2 pt-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-bold text-slate-900">{formatCurrency(product.price)}</span>
            <span className="text-sm text-slate-400 line-through">{formatCurrency(product.mrp)}</span>
            {discount > 0 ? (
              <span className="text-xs font-semibold text-emerald-600">{discount}% off</span>
            ) : null}
          </div>

          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <TruckIcon className="h-4 w-4 text-slate-400" />
            {product.deliveryEstimate}
            {product.freeDelivery ? (
              <span className="font-semibold text-emerald-600">· Free</span>
            ) : null}
          </p>

          <div className="space-y-2">
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-surface-border text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={handleAddToCart}
              className={cn(
                'inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300',
                added ? 'bg-emerald-600' : 'bg-accent-500 hover:bg-accent-600',
              )}
            >
              {added ? (
                <>
                  <CheckIcon className="h-4 w-4" /> Added
                </>
              ) : (
                'Add to Cart'
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
