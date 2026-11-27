import type { ProductWithRelations } from './product.repository';
import type { CategorySummaryDto, ProductDto, SkuDto } from './product.types';

type SkuEntity = ProductWithRelations['skus'][number];
type CategoryEntity = ProductWithRelations['categories'][number];

export const toCategorySummaryDto = (category: CategoryEntity): CategorySummaryDto => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
});

export const toSkuDto = (sku: SkuEntity): SkuDto => ({
  id: sku.id,
  code: sku.code,
  price: Number(sku.price),
  attributes: (sku.attributes ?? {}) as Record<string, unknown>,
  status: sku.status,
  createdAt: sku.createdAt.toISOString(),
  updatedAt: sku.updatedAt.toISOString(),
});

export const toProductDto = (product: ProductWithRelations): ProductDto => ({
  id: product.id,
  vendorId: product.vendorId,
  vendorName: product.vendor.name,
  name: product.name,
  description: product.description,
  imagePrompt: product.imagePrompt,
  status: product.status,
  categories: product.categories.map(toCategorySummaryDto),
  skus: product.skus.map(toSkuDto),
  createdAt: product.createdAt.toISOString(),
  updatedAt: product.updatedAt.toISOString(),
});
