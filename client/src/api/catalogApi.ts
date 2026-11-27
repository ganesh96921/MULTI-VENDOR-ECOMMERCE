import { baseApi } from './baseApi';
import { VENDOR_ID } from '@/lib/env';
import type {
  CreateProductInput,
  CreateSkuInput,
  Paginated,
  Product,
  ProductStatus,
  Sku,
  UpdateProductInput,
} from '@/types';

const productsBase = `/vendors/${VENDOR_ID}/products`;

export interface ListProductsArgs {
  limit?: number;
  cursor?: string | null;
  status?: ProductStatus;
}

export interface SearchProductsArgs {
  q: string;
  limit?: number;
  cursor?: string | null;
}

export interface UpdateProductArgs {
  productId: number | string;
  body: UpdateProductInput;
}

export interface CreateSkuArgs {
  productId: number | string;
  body: CreateSkuInput;
}

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<Paginated<Product>, ListProductsArgs | void>({
      query: (args) => {
        const { limit = 20, cursor, status } = args ?? {};
        return {
          url: productsBase,
          params: {
            limit,
            ...(cursor ? { cursor } : {}),
            ...(status ? { status } : {}),
          },
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((product) => ({ type: 'Product' as const, id: product.id })),
              { type: 'Product' as const, id: 'LIST' },
            ]
          : [{ type: 'Product' as const, id: 'LIST' }],
    }),

    searchProducts: builder.query<Paginated<Product>, SearchProductsArgs>({
      query: ({ q, limit = 20, cursor }) => ({
        url: `${productsBase}/search`,
        params: {
          q,
          limit,
          ...(cursor ? { cursor } : {}),
        },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((product) => ({ type: 'Product' as const, id: product.id })),
              { type: 'Product' as const, id: 'LIST' },
            ]
          : [{ type: 'Product' as const, id: 'LIST' }],
    }),

    getProduct: builder.query<Product, number | string>({
      query: (productId) => `${productsBase}/${productId}`,
      providesTags: (_result, _error, productId) => [{ type: 'Product', id: productId }],
    }),

    createProduct: builder.mutation<Product, CreateProductInput>({
      query: (body) => ({
        url: productsBase,
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),

    updateProduct: builder.mutation<Product, UpdateProductArgs>({
      query: ({ productId, body }) => ({
        url: `${productsBase}/${productId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: 'Product', id: productId },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    deleteProduct: builder.mutation<void, number | string>({
      query: (productId) => ({
        url: `${productsBase}/${productId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, productId) => [
        { type: 'Product', id: productId },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    createSku: builder.mutation<Sku, CreateSkuArgs>({
      query: ({ productId, body }) => ({
        url: `${productsBase}/${productId}/skus`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: 'Product', id: productId },
        { type: 'Sku', id: 'LIST' },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetProductsQuery,
  useSearchProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useCreateSkuMutation,
} = catalogApi;
