import type { OrderStatus } from '@/storefront/types';

/** Ordered lifecycle used to render the tracking stepper. */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

/** Human labels for the return lifecycle returned by `/returns`. */
export const RETURN_STATUS_LABEL: Record<string, string> = {
  REQUESTED: 'Requested',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PICKUP_SCHEDULED: 'Pickup scheduled',
  REFUNDED: 'Refunded',
};
