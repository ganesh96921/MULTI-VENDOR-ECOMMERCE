import type { OrderStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import { NotFoundError } from '../../errors/AppError';
import { generateOrderNumber, generateTrackingNumber } from '../../utils/identifiers';
import { logger } from '../../utils/logger';
import { sendMail } from '../../utils/mailer';
import { roundCurrency, shippingFor } from '../../utils/pricing';
import { buildOrderConfirmationEmail, buildOrderUpdateEmail } from './order.email';
import { toOrderDto } from './order.mapper';
import type {
  CreateOrderData,
  CreateOrderItemData,
  CreateOrderShipmentData,
  OrderRepository,
  OrderWithRelations,
} from './order.repository';
import type { CreateOrderBody, UpdateShipmentBody } from './order.schemas';
import type { OrderDto } from './order.types';

const ESTIMATED_DELIVERY = '2–5 business days';

/**
 * Order use cases: turn a cart into a persisted, multi-vendor order, notify the
 * buyer by email, and expose tracking/status operations.
 */
export class OrderService {
  constructor(private readonly repository: OrderRepository) {}

  async createOrder(input: CreateOrderBody): Promise<OrderDto> {
    const items = this.buildItems(input);
    const shipments = this.buildShipments(items);

    const itemsTotal = roundCurrency(items.reduce((sum, item) => sum + item.lineTotal, 0));
    const shippingTotal = roundCurrency(shipments.reduce((sum, shipment) => sum + shipment.shipping, 0));
    const grandTotal = roundCurrency(itemsTotal + shippingTotal);

    const paymentStatus: PaymentStatus = input.paymentStatus ?? 'PENDING';
    const initialStatus: OrderStatus =
      paymentStatus === 'PAID' || input.paymentMethod === 'COD' ? 'CONFIRMED' : 'PENDING';

    let customerId: number | null = null;
    if (input.phone) {
      const customer = await this.repository.upsertCustomer(input.phone, {
        name: input.customerName,
        email: input.email,
      });
      customerId = customer.id;
    }

    const data: CreateOrderData = {
      orderNumber: generateOrderNumber(),
      customerId,
      customerName: input.customerName,
      email: input.email,
      phone: input.phone ?? null,
      address: input.address,
      paymentMethod: input.paymentMethod as PaymentMethod,
      paymentStatus,
      status: initialStatus,
      razorpayOrderId: input.razorpayOrderId ?? null,
      razorpayPaymentId: input.razorpayPaymentId ?? null,
      currency: (input.currency ?? 'INR').toUpperCase(),
      itemsTotal,
      shippingTotal,
      grandTotal,
      items,
      shipments: shipments.map((shipment) => ({ ...shipment, status: initialStatus })),
    };

    const order = await this.repository.create(data);
    const dto = toOrderDto(order);

    // Fire the confirmation email; delivery failures never fail the order.
    await sendMail({ to: dto.email, ...buildOrderConfirmationEmail(dto) });

    logger.info(
      `Order ${dto.orderNumber} created for ${dto.email} (${dto.shipments.length} shipment(s), total ${dto.grandTotal} ${dto.currency})`,
    );

    return dto;
  }

  async getOrder(key: string): Promise<OrderDto> {
    const order = await this.findOrder(key);
    if (!order) {
      throw new NotFoundError('Order');
    }
    return toOrderDto(order);
  }

  async listOrdersByPhone(phone: string): Promise<OrderDto[]> {
    const orders = await this.repository.findManyByPhone(phone);
    return orders.map(toOrderDto);
  }

  async updateShipmentStatus(key: string, input: UpdateShipmentBody): Promise<OrderDto> {
    const order = await this.findOrder(key);
    if (!order) {
      throw new NotFoundError('Order');
    }

    const updated = await this.repository.updateShipmentStatus(order.id, input.vendorId, input.status);
    if (updated === 0) {
      throw new NotFoundError('Shipment');
    }

    await this.repository.syncOrderStatus(order.id);
    const refreshed = await this.repository.findById(order.id);
    if (!refreshed) {
      throw new NotFoundError('Order');
    }

    const dto = toOrderDto(refreshed);

    // Notify the buyer of the fulfilment update; failures never fail the request.
    await sendMail({ to: dto.email, ...buildOrderUpdateEmail(dto) });
    logger.info(`Order ${dto.orderNumber} update email queued for ${dto.email} (status ${dto.status})`);

    return dto;
  }

  private buildItems(input: CreateOrderBody): CreateOrderItemData[] {
    return input.items.map((item) => ({
      vendorId: item.vendorId,
      vendorName: item.vendorName,
      productId: item.productId,
      variant: item.variant ?? null,
      title: item.title,
      image: item.image ?? '',
      unitPrice: item.price,
      quantity: item.quantity,
      lineTotal: roundCurrency(item.price * item.quantity),
    }));
  }

  /** One shipment per vendor, so each can be tracked and fulfilled separately. */
  private buildShipments(items: CreateOrderItemData[]): CreateOrderShipmentData[] {
    const groups = new Map<string, CreateOrderItemData[]>();
    for (const item of items) {
      const bucket = groups.get(item.vendorId) ?? [];
      bucket.push(item);
      groups.set(item.vendorId, bucket);
    }

    return [...groups.entries()].map(([vendorId, vendorItems]) => {
      const subtotal = roundCurrency(vendorItems.reduce((sum, item) => sum + item.lineTotal, 0));
      return {
        vendorId,
        vendorName: vendorItems[0].vendorName,
        status: 'CONFIRMED',
        trackingNumber: generateTrackingNumber(vendorId),
        estimatedDelivery: ESTIMATED_DELIVERY,
        subtotal,
        shipping: shippingFor(subtotal),
      };
    });
  }

  private async findOrder(key: string): Promise<OrderWithRelations | null> {
    const byNumber = await this.repository.findByNumber(key.trim().toUpperCase());
    if (byNumber) {
      return byNumber;
    }
    return /^\d+$/u.test(key.trim()) ? this.repository.findById(Number(key)) : null;
  }
}
