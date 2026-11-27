import { z } from 'zod';

export const createPaymentOrderBodySchema = z.object({
  amount: z.number().positive('Amount must be greater than zero'),
  currency: z.string().trim().length(3).optional(),
  receipt: z.string().trim().max(64).optional(),
  notes: z.record(z.string().max(256)).optional(),
});

export const verifyPaymentBodySchema = z.object({
  razorpay_order_id: z.string().trim().min(1, 'razorpay_order_id is required'),
  razorpay_payment_id: z.string().trim().min(1, 'razorpay_payment_id is required'),
  razorpay_signature: z.string().trim().min(1, 'razorpay_signature is required'),
});

export type CreatePaymentOrderBody = z.infer<typeof createPaymentOrderBodySchema>;
export type VerifyPaymentBody = z.infer<typeof verifyPaymentBodySchema>;
