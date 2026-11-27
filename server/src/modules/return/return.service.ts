import { NotFoundError } from '../../errors/AppError';
import { logger } from '../../utils/logger';
import { toReturnDto } from './return.mapper';
import type { ReturnRepository } from './return.repository';
import type { CreateReturnBody, UpdateReturnStatusBody } from './return.schemas';
import type { ReturnDto } from './return.types';

/**
 * Returns & refunds: raise a request against an order (or a single line),
 * track it, and advance its status through to a refund.
 */
export class ReturnService {
  constructor(private readonly repository: ReturnRepository) {}

  async createRequest(input: CreateReturnBody): Promise<ReturnDto> {
    const order = await this.repository.findOrderByNumber(input.orderNumber.trim().toUpperCase());
    if (!order) {
      throw new NotFoundError('Order');
    }

    let refundAmount: number;
    if (input.orderItemId) {
      const item = await this.repository.findOrderItem(order.id, input.orderItemId);
      if (!item) {
        throw new NotFoundError('Order item');
      }
      refundAmount = Number(item.lineTotal);
    } else {
      refundAmount = Number(order.grandTotal);
    }

    const request = await this.repository.create({
      orderId: order.id,
      orderItemId: input.orderItemId ?? null,
      reason: input.reason,
      refundAmount,
      refundMethod: input.refundMethod ?? 'original',
    });

    logger.info(`Return ${request.reference} requested for order ${order.orderNumber}`);
    return toReturnDto(request);
  }

  async listByOrder(orderNumber: string): Promise<ReturnDto[]> {
    const order = await this.repository.findOrderByNumber(orderNumber.trim().toUpperCase());
    if (!order) {
      throw new NotFoundError('Order');
    }
    const requests = await this.repository.findManyByOrderId(order.id);
    return requests.map(toReturnDto);
  }

  async getByReference(reference: string): Promise<ReturnDto> {
    const request = await this.repository.findByReference(reference);
    if (!request) {
      throw new NotFoundError('Return request');
    }
    return toReturnDto(request);
  }

  async updateStatus(reference: string, input: UpdateReturnStatusBody): Promise<ReturnDto> {
    const request = await this.repository.findByReference(reference);
    if (!request) {
      throw new NotFoundError('Return request');
    }

    const updated = await this.repository.updateStatus(request.id, input.status);

    if (input.status === 'REFUNDED') {
      // A line-level refund is partial; a whole-order refund is complete.
      await this.repository.updateOrderPaymentStatus(
        request.orderId,
        request.orderItemId ? 'PARTIALLY_REFUNDED' : 'REFUNDED',
      );
    }

    return toReturnDto(updated);
  }
}
