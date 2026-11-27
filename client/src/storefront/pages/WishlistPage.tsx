import { Link } from 'react-router-dom';
import { getProductById } from '@/storefront/data';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { useAppSelector } from '@/app/hooks';
import { selectWishlistIds } from '@/features/wishlist/wishlistSlice';
import { ProductGrid } from '@/storefront/components/home/ProductGrid';
import { HeartIcon } from '@/storefront/components/icons';

export function WishlistPage() {
  // Subscribe to live catalog updates so API-backed products resolve here.
  useLiveCatalog();
  const productIds = useAppSelector(selectWishlistIds);
  const products = productIds
    .map((productId) => getProductById(productId))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  if (products.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-slate-400 shadow-card">
          <HeartIcon className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Your wishlist is empty</h1>
        <p className="mt-2 text-sm text-slate-500">
          Tap the heart on any product to save it for later.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Discover products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Your wishlist
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {products.length} {products.length === 1 ? 'item' : 'items'} saved for later.
        </p>
      </div>
      <ProductGrid products={products} />
    </div>
  );
}
