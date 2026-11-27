import type { Product } from '@/storefront/types';
import { discountPercent, products } from '@/storefront/data/products';
import { getLiveCatalog } from '@/storefront/lib/liveCatalog';

/** Bundled demo products merged with live, API-backed products (live first). */
function catalogProducts(): Product[] {
  return [...getLiveCatalog().products, ...products];
}

export type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'newest' | 'discount';

export interface ProductQuery {
  q?: string;
  category?: string;
  vendorIds?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export interface ProductQueryResult {
  items: Product[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
}

export const DEFAULT_PAGE_SIZE = 8;

const relevanceScore = (product: Product): number =>
  product.rating * Math.log(product.reviewCount + 1);

export function sortProducts(items: Product[], sort: SortKey): Product[] {
  const copy = [...items];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'newest':
      return copy.sort((a, b) => b.reviewCount - a.reviewCount);
    case 'discount':
      return copy.sort((a, b) => discountPercent(b) - discountPercent(a));
    case 'relevance':
    default:
      return copy.sort((a, b) => relevanceScore(b) - relevanceScore(a));
  }
}

/** Filters, sorts and paginates the catalog. Pure — driven entirely by `query`. */
export function queryProducts(query: ProductQuery = {}): ProductQueryResult {
  const term = query.q?.trim().toLowerCase() ?? '';

  const filtered = catalogProducts().filter((product) => {
    if (query.category && product.categorySlug !== query.category) return false;
    if (query.vendorIds && query.vendorIds.length > 0 && !query.vendorIds.includes(product.vendorId)) {
      return false;
    }
    if (query.minPrice !== undefined && product.price < query.minPrice) return false;
    if (query.maxPrice !== undefined && product.price > query.maxPrice) return false;
    if (query.minRating !== undefined && product.rating < query.minRating) return false;
    if (term) {
      const haystack = `${product.title} ${product.categorySlug} ${product.slug}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });

  const sorted = sortProducts(filtered, query.sort ?? 'relevance');
  const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const total = sorted.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, query.page ?? 1), pageCount);
  const start = (page - 1) * pageSize;

  return { items: sorted.slice(start, start + pageSize), total, page, pageCount, pageSize };
}

/** Inclusive price floor/ceiling across the catalog, used to seed the price filter. */
export function priceBounds(): { min: number; max: number } {
  const prices = catalogProducts().map((product) => product.price);
  if (prices.length === 0) {
    return { min: 0, max: 0 };
  }
  return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) };
}
