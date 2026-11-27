import { baseApi } from './baseApi';
import type { Order } from '@/storefront/types';

export type PaymentMethodCode = 'CARD' | 'UPI' | 'NETBANKING' | 'RAZORPAY' | 'COD';
export type PaymentStatusCode = 'PENDING' | 'PAID' | 'FAILED';

export interface CreateOrderItemInput {
  productId: string;
  variant?: string;
  title: string;
  price: number;
  image?: string;
  quantity: number;
  vendorId: string;
  vendorName: string;
}

export interface CreateOrderInput {
  customerName: string;
  email: string;
  phone?: string;
  address: string;
  paymentMethod: PaymentMethodCode;
  paymentStatus?: PaymentStatusCode;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  currency?: string;
  items: CreateOrderItemInput[];
}

export interface UpdateShipmentArgs {
  orderNumber: string;
  vendorId: string;
  status: string;
}

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation<Order, CreateOrderInput>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: [{ type: 'Order', id: 'LIST' }],
    }),

    getOrder: builder.query<Order, string>({
      query: (orderNumber) => `/orders/${encodeURIComponent(orderNumber)}`,
      providesTags: (_result, _error, orderNumber) => [{ type: 'Order', id: orderNumber }],
    }),

    listOrders: builder.query<Order[], string>({
      query: (phone) => ({ url: '/orders', params: { phone } }),
      transformResponse: (response: { data: Order[] }) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map((order) => ({ type: 'Order' as const, id: order.id })),
              { type: 'Order' as const, id: 'LIST' },
            ]
          : [{ type: 'Order' as const, id: 'LIST' }],
    }),

    updateShipmentStatus: builder.mutation<Order, UpdateShipmentArgs>({
      query: ({ orderNumber, vendorId, status }) => ({
        url: `/orders/${encodeURIComponent(orderNumber)}/shipments`,
        method: 'PATCH',
        body: { vendorId, status },
      }),
      invalidatesTags: (_result, _error, { orderNumber }) => [{ type: 'Order', id: orderNumber }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateOrderMutation,
  useGetOrderQuery,
  useLazyGetOrderQuery,
  useListOrdersQuery,
  useUpdateShipmentStatusMutation,
} = ordersApi;
