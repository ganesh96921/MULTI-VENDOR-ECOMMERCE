import { RETURN_STATUS_LABEL } from '../order/order.types';
import type { ReturnWithRelations } from './return.repository';
import type { ReturnDto } from './return.types';

export const toReturnDto = (request: ReturnWithRelations): ReturnDto => ({
  reference: request.reference,
  orderNumber: request.order.orderNumber,
  orderId: request.orderId,
  orderItemId: request.orderItemId,
  reason: request.reason,
  status: RETURN_STATUS_LABEL[request.status],
  refundAmount: Number(request.refundAmount),
  refundMethod: request.refundMethod,
  createdAt: request.createdAt.toISOString(),
  updatedAt: request.updatedAt.toISOString(),
});
