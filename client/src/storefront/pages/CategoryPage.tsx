import { Navigate, useParams } from 'react-router-dom';
import { getCategoryBySlug } from '@/storefront/data';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { ShopPage } from './ShopPage';

/** Resolves `/category/:slug`; unknown slugs fall back to the full shop. */
export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  // Subscribe so API-backed categories resolve even on a direct visit.
  useLiveCatalog();
  const category = slug ? getCategoryBySlug(slug) : undefined;

  if (!category) {
    return <Navigate to="/shop" replace />;
  }

  return <ShopPage categorySlug={category.slug} />;
}
