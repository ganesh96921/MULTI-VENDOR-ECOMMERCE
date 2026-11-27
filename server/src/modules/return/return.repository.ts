import type { Order, OrderItem, Prisma, PrismaClient, ReturnStatus } from '@prisma/client';

/** Relations always loaded so the mapper can surface the order number. */
export const RETURN_INCLUDE = {
  order: { select: { orderNumber: true } },
} satisfies Prisma.ReturnRequestInclude;

export type ReturnWithRelations = Prisma.ReturnRequestGetPayload<{ include: typeof RETURN_INCLUDE }>;

export interface CreateReturnData {
  orderId: number;
  orderItemId: number | null;
  reason: string;
  refundAmount: number;
  refundMethod: string;
}

/** Persistence for return / refund requests. */
export class ReturnRepository {
  constructor(private readonly db: PrismaClient) {}

  findOrderByNumber(orderNumber: string): Promise<Order | null> {
    return this.db.order.findUnique({ where: { orderNumber } });
  }

  findOrderItem(orderId: number, itemId: number): Promise<OrderItem | null> {
    return this.db.orderItem.findFirst({ where: { id: itemId, orderId } });
  }

  create(data: CreateReturnData): Promise<ReturnWithRelations> {
    return this.db.returnRequest.create({ data, include: RETURN_INCLUDE });
  }

  findByReference(reference: string): Promise<ReturnWithRelations | null> {
    return this.db.returnRequest.findUnique({ where: { reference }, include: RETURN_INCLUDE });
  }

  findManyByOrderId(orderId: number): Promise<ReturnWithRelations[]> {
    return this.db.returnRequest.findMany({
      where: { orderId },
      include: RETURN_INCLUDE,
      orderBy: { id: 'desc' },
    });
  }

  updateStatus(id: number, status: ReturnStatus): Promise<ReturnWithRelations> {
    return this.db.returnRequest.update({ where: { id }, data: { status }, include: RETURN_INCLUDE });
  }

  async updateOrderPaymentStatus(orderId: number, status: 'REFUNDED' | 'PARTIALLY_REFUNDED'): Promise<void> {
    await this.db.order.update({ where: { id: orderId }, data: { paymentStatus: status } });
  }
}
