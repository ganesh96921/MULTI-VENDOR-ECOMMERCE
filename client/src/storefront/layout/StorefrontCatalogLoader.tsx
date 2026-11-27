import { useEffect, useMemo } from 'react';
import { useGetProductsQuery } from '@/api/catalogApi';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi';
import { setLiveCatalog } from '@/storefront/lib/liveCatalog';
import { categories as staticCategories } from '@/storefront/data/categories';
import {
  toStorefrontCategory,
  toStorefrontProduct,
  toStorefrontVendor,
} from '@/storefront/lib/apiCatalog';
import type { Vendor } from '@/storefront/types';

/**
 * Fetches the live catalog from the API and pushes it into the storefront
 * catalog store. Mounted once in the storefront layout; invisible otherwise.
 */
export function StorefrontCatalogLoader() {
  const { data: productsPage } = useGetProductsQuery({ status: 'ACTIVE', limit: 100 });
  const { data: apiCategories } = useGetCategoriesQuery();

  const liveCatalog = useMemo(() => {
    const items = productsPage?.data ?? [];

    // Match database categories onto the bundled storefront categories by name so
    // a product filed under "Sports & Outdoors" shows inside the existing
    // `sports` category shoppers already navigate to.
    const slugByName = new Map(
      staticCategories.map((category) => [category.name.trim().toLowerCase(), category.slug]),
    );
    const resolveCategorySlug = (category: { name: string; slug: string }) =>
      slugByName.get(category.name.trim().toLowerCase()) ?? category.slug;

    const vendorMap = new Map<string, Vendor>();
    for (const item of items) {
      const vendor = toStorefrontVendor(item);
      const existing = vendorMap.get(vendor.id);
      if (existing) {
        vendorMap.set(vendor.id, { ...existing, productCount: existing.productCount + 1 });
      } else {
        vendorMap.set(vendor.id, { ...vendor, productCount: 1 });
      }
    }

    return {
      products: items.map((item) => toStorefrontProduct(item, resolveCategorySlug)),
      vendors: [...vendorMap.values()],
      categories: (apiCategories ?? [])
        .filter((category) => !slugByName.has(category.name.trim().toLowerCase()))
        .map(toStorefrontCategory),
    };
  }, [productsPage, apiCategories]);

  useEffect(() => {
    setLiveCatalog(liveCatalog);
  }, [liveCatalog]);

  return null;
}
