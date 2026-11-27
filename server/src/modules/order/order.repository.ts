import type {
  Customer,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  PrismaClient,
} from '@prisma/client';
import { ORDER_STATUS_FLOW } from './order.types';

/** Relations always loaded so the mapper can build a full order DTO. */
export const ORDER_INCLUDE = {
  items: { orderBy: { id: 'asc' } },
  shipments: { orderBy: { id: 'asc' } },
  returns: { orderBy: { id: 'asc' } },
} satisfies Prisma.OrderInclude;

export type OrderWithRelations = Prisma.OrderGetPayload<{ include: typeof ORDER_INCLUDE }>;

export interface CreateOrderItemData {
  vendorId: string;
  vendorName: string;
  productId: string;
  variant: string | null;
  title: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CreateOrderShipmentData {
  vendorId: string;
  vendorName: string;
  status: OrderStatus;
  trackingNumber: string;
  estimatedDelivery: string;
  subtotal: number;
  shipping: number;
}

export interface CreateOrderData {
  orderNumber: string;
  customerId: number | null;
  customerName: string;
  email: string;
  phone: string | null;
  address: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  currency: string;
  itemsTotal: number;
  shippingTotal: number;
  grandTotal: number;
  items: CreateOrderItemData[];
  shipments: CreateOrderShipmentData[];
}

export interface CustomerPatch {
  name?: string;
  email?: string;
}

/** Persistence for orders, per-vendor shipments and their line items. */
export class OrderRepository {
  constructor(private readonly db: PrismaClient) {}

  create(data: CreateOrderData): Promise<OrderWithRelations> {
    return this.db.order.create({
      data: {
        orderNumber: data.orderNumber,
        customerId: data.customerId,
        customerName: data.customerName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
        status: data.status,
        razorpayOrderId: data.razorpayOrderId,
        razorpayPaymentId: data.razorpayPaymentId,
        currency: data.currency,
        itemsTotal: data.itemsTotal,
        shippingTotal: data.shippingTotal,
        grandTotal: data.grandTotal,
        items: { create: data.items },
        shipments: { create: data.shipments },
      },
      include: ORDER_INCLUDE,
    });
  }

  findByNumber(orderNumber: string): Promise<OrderWithRelations | null> {
    return this.db.order.findUnique({ where: { orderNumber }, include: ORDER_INCLUDE });
  }

  findById(id: number): Promise<OrderWithRelations | null> {
    return this.db.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
  }

  findManyByPhone(phone: string): Promise<OrderWithRelations[]> {
    return this.db.order.findMany({
      where: { phone },
      include: ORDER_INCLUDE,
      orderBy: { id: 'desc' },
      take: 50,
    });
  }

  async updateShipmentStatus(orderId: number, vendorId: string, status: OrderStatus): Promise<number> {
    const result = await this.db.orderShipment.updateMany({
      where: { orderId, vendorId },
      data: { status },
    });
    return result.count;
  }

  /** Rolls the overall order status up from its shipments (least-advanced wins). */
  async syncOrderStatus(orderId: number): Promise<void> {
    const shipments = await this.db.orderShipment.findMany({
      where: { orderId },
      select: { status: true },
    });
    if (shipments.length === 0) return;

    const statuses = shipments.map((shipment) => shipment.status);
    const active = statuses.filter((status) => status !== 'CANCELLED');
    const status: OrderStatus =
      active.length === 0
        ? 'CANCELLED'
        : active.reduce((least, current) =>
            ORDER_STATUS_FLOW.indexOf(current) < ORDER_STATUS_FLOW.indexOf(least) ? current : least,
          );

    await this.db.order.update({ where: { id: orderId }, data: { status } });
  }

  async setPaymentStatus(orderId: number, status: PaymentStatus): Promise<void> {
    await this.db.order.update({ where: { id: orderId }, data: { paymentStatus: status } });
  }

  findCustomerByPhone(phone: string): Promise<Customer | null> {
    return this.db.customer.findUnique({ where: { phone } });
  }

  upsertCustomer(phone: string, patch: CustomerPatch): Promise<Customer> {
    return this.db.customer.upsert({
      where: { phone },
      create: { phone, name: patch.name ?? null, email: patch.email ?? null },
      update: {
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.email !== undefined ? { email: patch.email } : {}),
      },
    });
  }
}
