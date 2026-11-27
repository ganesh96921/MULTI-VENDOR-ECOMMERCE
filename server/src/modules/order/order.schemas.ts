import { z } from 'zod';

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{7,15}$/u, 'Enter a valid phone number');

const orderItemSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  variant: z.string().trim().max(120).optional(),
  title: z.string().trim().min(1).max(255),
  price: z.number().nonnegative('Price must be zero or greater'),
  image: z.string().trim().max(1024).optional().default(''),
  quantity: z.number().int().positive().max(999),
  vendorId: z.string().trim().min(1).max(64),
  vendorName: z.string().trim().min(1).max(191),
});

export const createOrderBodySchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Enter a valid email address'),
  phone: phoneSchema.optional(),
  address: z.string().trim().min(5, 'Enter your shipping address').max(512),
  paymentMethod: z.enum(['CARD', 'UPI', 'NETBANKING', 'RAZORPAY', 'COD']),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED']).optional(),
  razorpayOrderId: z.string().trim().max(64).optional(),
  razorpayPaymentId: z.string().trim().max(64).optional(),
  currency: z.string().trim().length(3).optional(),
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
});

export const orderNumberParamSchema = z.object({
  orderNumber: z.string().trim().min(1).max(32),
});

export const listOrdersQuerySchema = z.object({
  phone: phoneSchema,
});

export const updateShipmentBodySchema = z.object({
  vendorId: z.string().trim().min(1).max(64),
  status: z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']),
});

export type CreateOrderBody = z.infer<typeof createOrderBodySchema>;
export type OrderNumberParams = z.infer<typeof orderNumberParamSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
export type UpdateShipmentBody = z.infer<typeof updateShipmentBodySchema>;
