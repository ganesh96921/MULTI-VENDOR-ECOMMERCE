import type { PaymentMethod, PaymentStatus, ReturnStatus } from '@prisma/client';
import type { OrderStatus } from '@prisma/client';

/** Ordered fulfilment lifecycle used for tracking and overall-status roll-up. */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

/** Human labels that match the storefront's `OrderStatus` union. */
export type OrderStatusLabel =
  | 'Pending'
  | 'Confirmed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUS_LABEL: Record<OrderStatus, OrderStatusLabel> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  CARD: 'Credit / Debit Card',
  UPI: 'UPI',
  NETBANKING: 'Net Banking',
  RAZORPAY: 'Razorpay',
  COD: 'Cash on Delivery',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
  PARTIALLY_REFUNDED: 'Partially refunded',
};

export const RETURN_STATUS_LABEL: Record<ReturnStatus, string> = {
  REQUESTED: 'Requested',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PICKUP_SCHEDULED: 'Pickup scheduled',
  REFUNDED: 'Refunded',
};

export interface OrderItemDto {
  id: number;
  productId: string;
  variant?: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  vendorId: string;
  vendorName: string;
  lineTotal: number;
}

export interface ShipmentDto {
  vendorId: string;
  vendorName: string;
  items: OrderItemDto[];
  status: OrderStatusLabel;
  subtotal: number;
  shipping: number;
  trackingNumber: string;
  estimatedDelivery: string;
}

export interface ReturnSummaryDto {
  reference: string;
  orderItemId: number | null;
  reason: string;
  status: string;
  refundAmount: number;
  refundMethod: string;
  createdAt: string;
}

export interface OrderDto {
  /** Customer-facing order number; doubles as the id used in storefront URLs. */
  id: string;
  orderNumber: string;
  placedAt: string;
  customerName: string;
  email: string;
  phone: string | null;
  address: string;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatusLabel;
  shipments: ShipmentDto[];
  returns: ReturnSummaryDto[];
  itemsTotal: number;
  shippingTotal: number;
  grandTotal: number;
  currency: string;
}
