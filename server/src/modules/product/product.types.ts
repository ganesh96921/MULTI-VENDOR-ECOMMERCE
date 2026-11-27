import type { ProductStatus, SkuStatus } from '@prisma/client';

/** Wire representation of a category attached to a product. */
export interface CategorySummaryDto {
  id: number;
  name: string;
  slug: string;
}

export interface SkuDto {
  id: number;
  code: string;
  price: number;
  attributes: Record<string, unknown>;
  status: SkuStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDto {
  id: number;
  vendorId: number;
  vendorName: string;
  name: string;
  description: string | null;
  imagePrompt: string | null;
  status: ProductStatus;
  categories: CategorySummaryDto[];
  skus: SkuDto[];
  createdAt: string;
  updatedAt: string;
}
