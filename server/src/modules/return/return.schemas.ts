import { z } from 'zod';

export const returnStatusSchema = z.enum([
  'REQUESTED',
  'APPROVED',
  'REJECTED',
  'PICKUP_SCHEDULED',
  'REFUNDED',
]);

export const createReturnBodySchema = z.object({
  orderNumber: z.string().trim().min(1).max(32),
  orderItemId: z.number().int().positive().optional(),
  reason: z.string().trim().min(5, 'Tell us why you are returning this').max(512),
  refundMethod: z.enum(['original', 'upi', 'bank']).optional(),
});

export const returnReferenceParamSchema = z.object({
  reference: z.string().trim().min(1).max(64),
});

export const listReturnsQuerySchema = z.object({
  orderNumber: z.string().trim().min(1).max(32),
});

export const updateReturnStatusBodySchema = z.object({
  status: returnStatusSchema,
});

export type CreateReturnBody = z.infer<typeof createReturnBodySchema>;
export type ReturnReferenceParams = z.infer<typeof returnReferenceParamSchema>;
export type ListReturnsQuery = z.infer<typeof listReturnsQuerySchema>;
export type UpdateReturnStatusBody = z.infer<typeof updateReturnStatusBodySchema>;
