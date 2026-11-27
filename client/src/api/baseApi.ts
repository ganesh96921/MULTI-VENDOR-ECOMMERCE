import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '@/lib/env';
import { readStoredToken } from '@/features/auth/authStorage';

/**
 * Single RTK Query api instance. Feature slices inject their endpoints into it
 * so the store only needs one reducer/middleware pair.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers) => {
      const token = readStoredToken();
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Product', 'Sku', 'Category', 'Order', 'Return', 'Auth'],
  endpoints: () => ({}),
});
