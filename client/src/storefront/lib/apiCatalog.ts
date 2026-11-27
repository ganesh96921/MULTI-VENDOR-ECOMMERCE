import type { Category as ApiCategory, Product as ApiProduct } from '@/types';
import type { Category, Product, Vendor } from '@/storefront/types';
import { buildProductImagePrompt } from '@/lib/productImage';

/** Turns a display name into a URL-safe slug. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Storefront-side id for a database vendor (numeric ids never collide with demo ids). */
export function vendorKey(vendorId: number): string {
  return `v-${vendorId}`;
}

/**
 * Maps a database product into the storefront product shape. `resolveCategorySlug`
 * lets the caller map a database category onto the storefront's existing category
 * slug (matched by name) so live products land in the categories shoppers browse.
 */
export function toStorefrontProduct(
  product: ApiProduct,
  resolveCategorySlug?: (category: { name: string; slug: string }) => string,
): Product {
  const prices = product.skus.map((sku) => sku.price);
  const price = prices.length > 0 ? Math.min(...prices) : 0;
  const category = product.categories[0];
  const categorySlug = category
    ? resolveCategorySlug?.(category) ?? category.slug
    : '';

  return {
    id: `api-${product.id}`,
    slug: `${slugify(product.name) || 'product'}-${product.id}`,
    title: product.name,
    vendorId: vendorKey(product.vendorId),
    categorySlug,
    price,
    mrp: price,
    rating: 4.5,
    reviewCount: 0,
    imagePrompt:
      product.imagePrompt?.trim() || buildProductImagePrompt(product.name, product.description),
    deliveryEstimate: 'Arrives in 3 days',
    freeDelivery: true,
    badges: ['New'],
  };
}

/** Maps a database product's vendor into the storefront vendor shape. */
export function toStorefrontVendor(product: ApiProduct): Vendor {
  const name = product.vendorName || 'Marketplace Seller';
  return {
    id: vendorKey(product.vendorId),
    slug: slugify(name) || `vendor-${product.vendorId}`,
    name,
    tagline: 'Verified marketplace seller',
    logoPrompt: `Minimalist brand app icon for ${name}, flat vector logo, no text, no watermark`,
    bannerPrompt: `Modern retail storefront banner for ${name}, wide shot, studio lighting, no text, no watermark`,
    rating: 4.5,
    reviewCount: 0,
    followersCount: 0,
    positiveFeedbackPct: 95,
    productCount: 0,
    verified: true,
    sinceYear: new Date(product.createdAt).getFullYear() || new Date().getFullYear(),
    location: 'Marketplace',
  };
}

/** Maps a database category into the storefront category shape. */
export function toStorefrontCategory(category: ApiCategory): Category {
  return {
    id: `api-cat-${category.id}`,
    slug: category.slug,
    name: category.name,
    imagePrompt: `Featured ${category.name} product collection, studio product photography, clean plain background, no text, no watermark`,
  };
}
