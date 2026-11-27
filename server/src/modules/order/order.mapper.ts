import type { OrderWithRelations } from './order.repository';
import {
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  RETURN_STATUS_LABEL,
  type OrderDto,
  type OrderItemDto,
  type ReturnSummaryDto,
  type ShipmentDto,
} from './order.types';

type OrderItemEntity = OrderWithRelations['items'][number];
type ShipmentEntity = OrderWithRelations['shipments'][number];
type ReturnEntity = OrderWithRelations['returns'][number];

const toItemDto = (item: OrderItemEntity): OrderItemDto => ({
  id: item.id,
  productId: item.productId,
  ...(item.variant ? { variant: item.variant } : {}),
  title: item.title,
  price: Number(item.unitPrice),
  image: item.image,
  quantity: item.quantity,
  vendorId: item.vendorId,
  vendorName: item.vendorName,
  lineTotal: Number(item.lineTotal),
});

const toShipmentDto = (shipment: ShipmentEntity, items: OrderItemDto[]): ShipmentDto => ({
  vendorId: shipment.vendorId,
  vendorName: shipment.vendorName,
  items: items.filter((item) => item.vendorId === shipment.vendorId),
  status: ORDER_STATUS_LABEL[shipment.status],
  subtotal: Number(shipment.subtotal),
  shipping: Number(shipment.shipping),
  trackingNumber: shipment.trackingNumber,
  estimatedDelivery: shipment.estimatedDelivery,
});

const toReturnDto = (request: ReturnEntity): ReturnSummaryDto => ({
  reference: request.reference,
  orderItemId: request.orderItemId,
  reason: request.reason,
  status: RETURN_STATUS_LABEL[request.status],
  refundAmount: Number(request.refundAmount),
  refundMethod: request.refundMethod,
  createdAt: request.createdAt.toISOString(),
});

export const toOrderDto = (order: OrderWithRelations): OrderDto => {
  const items = order.items.map(toItemDto);

  return {
    id: order.orderNumber,
    orderNumber: order.orderNumber,
    placedAt: order.createdAt.toISOString(),
    customerName: order.customerName,
    email: order.email,
    phone: order.phone,
    address: order.address,
    paymentMethod: PAYMENT_METHOD_LABEL[order.paymentMethod],
    paymentStatus: PAYMENT_STATUS_LABEL[order.paymentStatus],
    status: ORDER_STATUS_LABEL[order.status],
    shipments: order.shipments.map((shipment) => toShipmentDto(shipment, items)),
    returns: order.returns.map(toReturnDto),
    itemsTotal: Number(order.itemsTotal),
    shippingTotal: Number(order.shippingTotal),
    grandTotal: Number(order.grandTotal),
    currency: order.currency,
  };
};
