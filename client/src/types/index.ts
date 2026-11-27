export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export type SkuStatus = 'ACTIVE' | 'INACTIVE';

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Sku {
  id: number;
  code: string;
  price: number;
  attributes: Record<string, unknown>;
  status: SkuStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  vendorId: number;
  vendorName: string;
  name: string;
  description: string | null;
  imagePrompt: string | null;
  status: ProductStatus;
  categories: Category[];
  skus: Sku[];
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  hasMore: boolean;
  nextCursor: string | null;
  count: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}

/** Payload shape returned by the API for any non-2xx response. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface CreateProductInput {
  name: string;
  description?: string;
  imagePrompt?: string;
  status?: ProductStatus;
  categoryIds?: number[];
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface CreateSkuInput {
  code: string;
  price: number;
  attributes?: Record<string, unknown>;
  status?: SkuStatus;
}
