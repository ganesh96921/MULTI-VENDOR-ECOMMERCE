import { z } from 'zod';

export const productStatusSchema = z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']);
export const skuStatusSchema = z.enum(['ACTIVE', 'INACTIVE']);

/** Treats empty query-string values (`?status=`) as "not provided". */
const blankToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema);

const vendorIdParam = z.object({
  vendorId: z.coerce.number().int().positive('vendorId must be a positive integer'),
});

const productIdParam = z.object({
  productId: z.coerce.number().int().positive('productId must be a positive integer'),
});

export const vendorParamsSchema = vendorIdParam;
export const productParamsSchema = vendorIdParam.merge(productIdParam);

const paginationFields = {
  limit: blankToUndefined(z.coerce.number().int().min(1).max(100).optional()),
  cursor: blankToUndefined(z.string().min(1).optional()),
};

export const listProductsQuerySchema = z.object({
  ...paginationFields,
  status: blankToUndefined(productStatusSchema.optional()),
  search: blankToUndefined(z.string().trim().min(1).optional()),
});

export const searchProductsQuerySchema = z.object({
  ...paginationFields,
  q: z.string().trim().min(1, 'Search query "q" is required'),
});

export const createProductBodySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200),
  description: z.string().trim().max(5000).optional(),
  imagePrompt: z.string().trim().max(512).optional(),
  status: productStatusSchema.optional(),
  categoryIds: z.array(z.number().int().positive()).optional(),
});

export const updateProductBodySchema = createProductBodySchema.partial();

export const createSkuBodySchema = z.object({
  code: z.string().trim().min(1, 'SKU code is required').max(64),
  price: z.number().nonnegative('Price must be zero or greater'),
  attributes: z.record(z.unknown()).optional(),
  status: skuStatusSchema.optional(),
});

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type SearchProductsQuery = z.infer<typeof searchProductsQuerySchema>;
export type CreateProductBody = z.infer<typeof createProductBodySchema>;
export type UpdateProductBody = z.infer<typeof updateProductBodySchema>;
export type CreateSkuBody = z.infer<typeof createSkuBodySchema>;
export type VendorParams = z.infer<typeof vendorParamsSchema>;
export type ProductParams = z.infer<typeof productParamsSchema>;
