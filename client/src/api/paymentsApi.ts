import { baseApi } from './baseApi';
import type { PaymentConfig, PaymentOrder } from '@/storefront/types';

export interface CreatePaymentOrderArgs {
  amount: number;
  currency?: string;
  receipt?: string;
}

export interface VerifyPaymentArgs {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export const paymentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPaymentConfig: builder.query<PaymentConfig, void>({
      query: () => '/payments/config',
    }),

    createPaymentOrder: builder.mutation<PaymentOrder, CreatePaymentOrderArgs>({
      query: (body) => ({ url: '/payments/razorpay/order', method: 'POST', body }),
    }),

    verifyPayment: builder.mutation<{ verified: boolean }, VerifyPaymentArgs>({
      query: (body) => ({ url: '/payments/razorpay/verify', method: 'POST', body }),
    }),
  }),
  overrideExisting: false,
});

export const { useGetPaymentConfigQuery, useCreatePaymentOrderMutation, useVerifyPaymentMutation } =
  paymentsApi;
