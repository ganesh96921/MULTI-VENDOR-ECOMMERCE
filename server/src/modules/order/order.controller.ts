import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import type {
  CreateOrderBody,
  ListOrdersQuery,
  OrderNumberParams,
  UpdateShipmentBody,
} from './order.schemas';
import type { OrderService } from './order.service';

/** HTTP adapter for order placement and tracking. */
export class OrderController {
  constructor(private readonly service: OrderService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const order = await this.service.createOrder(req.body as CreateOrderBody);
    res.status(201).json(order);
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const { orderNumber } = req.params as unknown as OrderNumberParams;
    const order = await this.service.getOrder(orderNumber);
    res.status(200).json(order);
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as ListOrdersQuery;
    const orders = await this.service.listOrdersByPhone(query.phone);
    res.status(200).json({ data: orders });
  });

  updateShipment = asyncHandler(async (req: Request, res: Response) => {
    const { orderNumber } = req.params as unknown as OrderNumberParams;
    const order = await this.service.updateShipmentStatus(orderNumber, req.body as UpdateShipmentBody);
    res.status(200).json(order);
  });
}
