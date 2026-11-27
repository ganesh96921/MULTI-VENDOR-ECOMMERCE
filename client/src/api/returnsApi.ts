import { baseApi } from './baseApi';
import type { ReturnRequestDto } from '@/storefront/types';

export type RefundMethodCode = 'original' | 'upi' | 'bank';
export type ReturnStatusCode = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'PICKUP_SCHEDULED' | 'REFUNDED';

export interface CreateReturnInput {
  orderNumber: string;
  orderItemId?: number;
  reason: string;
  refundMethod?: RefundMethodCode;
}

export const returnsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createReturn: builder.mutation<ReturnRequestDto, CreateReturnInput>({
      query: (body) => ({ url: '/returns', method: 'POST', body }),
      invalidatesTags: (_result, _error, { orderNumber }) => [
        { type: 'Return', id: orderNumber },
        { type: 'Order', id: orderNumber },
      ],
    }),

    listReturns: builder.query<ReturnRequestDto[], string>({
      query: (orderNumber) => ({ url: '/returns', params: { orderNumber } }),
      transformResponse: (response: { data: ReturnRequestDto[] }) => response.data,
      providesTags: (_result, _error, orderNumber) => [{ type: 'Return', id: orderNumber }],
    }),

    updateReturnStatus: builder.mutation<ReturnRequestDto, { reference: string; status: ReturnStatusCode }>({
      query: ({ reference, status }) => ({
        url: `/returns/${encodeURIComponent(reference)}/status`,
        method: 'PATCH',
        body: { status },
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useCreateReturnMutation, useListReturnsQuery, useUpdateReturnStatusMutation } =
  returnsApi;
