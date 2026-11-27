import type { Banner, Category, Product, PromoCard, SearchSuggestion, Vendor } from '@/storefront/types';
import { categories } from './categories';
import { heroBanners, promoCards } from './banners';
import { discountPercent, products } from './products';
import { vendors } from './vendors';
import { getLiveCatalog } from '@/storefront/lib/liveCatalog';

export { categories } from './categories';
export { vendors } from './vendors';
export { products, discountPercent } from './products';
export { heroBanners, promoCards } from './banners';

/**
 * The bundled demo catalog merged with products, categories and vendors that
 * come from the API (added through the seller console). Live rows come first so
 * newly created products surface at the top of listings.
 */
function allProducts(): Product[] {
  return [...getLiveCatalog().products, ...products];
}

function allCategories(): Category[] {
  const live = getLiveCatalog().categories;
  const staticSlugs = new Set(categories.map((category) => category.slug));
  return [...categories, ...live.filter((category) => !staticSlugs.has(category.slug))];
}

function allVendors(): Vendor[] {
  return [...getLiveCatalog().vendors, ...vendors];
}

export function getCategories(): Category[] {
  return allCategories();
}

export function getFeaturedVendors(): Vendor[] {
  return allVendors();
}

export function getVendorById(vendorId: string): Vendor | undefined {
  return allVendors().find((vendor) => vendor.id === vendorId);
}

export function getFeaturedProducts(): Product[] {
  return [...allProducts()].sort((a, b) => b.reviewCount - a.reviewCount);
}

export function getTrendingProducts(limit = 8): Product[] {
  return [...allProducts()].sort((a, b) => b.rating - a.rating).slice(0, limit);
}

export function getBanners(): Banner[] {
  return heroBanners;
}

export function getPromoCards(): PromoCard[] {
  return promoCards;
}

/** Up to six autocomplete suggestions (products first, then categories). */
export function searchSuggestions(term: string): SearchSuggestion[] {
  const query = term.trim().toLowerCase();
  if (!query) {
    return [];
  }

  const productHits: SearchSuggestion[] = allProducts()
    .filter((product) => product.title.toLowerCase().includes(query))
    .slice(0, 4)
    .map((product) => ({
      id: product.id,
      kind: 'product',
      label: product.title,
      sublabel: `${discountPercent(product)}% off`,
      href: `/product/${product.slug}`,
    }));

  const categoryHits: SearchSuggestion[] = allCategories()
    .filter((category) => category.name.toLowerCase().includes(query))
    .slice(0, 2)
    .map((category) => ({
      id: category.slug,
      kind: 'category',
      label: category.name,
      sublabel: 'Category',
      href: `/category/${category.slug}`,
    }));

  return [...productHits, ...categoryHits].slice(0, 6);
}

export function getAllProducts(): Product[] {
  return allProducts();
}

export function getProductById(productId: string): Product | undefined {
  return allProducts().find((product) => product.id === productId);
}

export function getProductBySlug(slug: string): Product | undefined {
  return allProducts().find((product) => product.slug === slug);
}

export function getVendorBySlug(slug: string): Vendor | undefined {
  return allVendors().find((vendor) => vendor.slug === slug);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return allCategories().find((category) => category.slug === slug);
}

export function getProductsByVendor(vendorId: string): Product[] {
  return allProducts().filter((product) => product.vendorId === vendorId);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return allProducts().filter((product) => product.categorySlug === categorySlug);
}

/** Other products from the same category, falling back to same-vendor picks. */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const catalog = allProducts();
  const sameCategory = catalog.filter(
    (entry) => entry.id !== product.id && entry.categorySlug === product.categorySlug,
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const sameVendor = catalog.filter(
    (entry) =>
      entry.id !== product.id &&
      entry.vendorId === product.vendorId &&
      !sameCategory.some((match) => match.id === entry.id),
  );
  return [...sameCategory, ...sameVendor].slice(0, limit);
}
