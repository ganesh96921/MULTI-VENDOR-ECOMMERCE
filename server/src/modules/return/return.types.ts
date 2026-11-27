export interface ReturnDto {
  reference: string;
  orderNumber: string;
  orderId: number;
  orderItemId: number | null;
  reason: string;
  status: string;
  refundAmount: number;
  refundMethod: string;
  createdAt: string;
  updatedAt: string;
}
