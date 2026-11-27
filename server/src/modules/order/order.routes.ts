import { Router } from 'express';
import { validate } from '../../middleware/validate';
import type { OrderController } from './order.controller';
import {
  createOrderBodySchema,
  listOrdersQuerySchema,
  orderNumberParamSchema,
  updateShipmentBodySchema,
} from './order.schemas';

/** Mounted at `/orders`. Place orders and track them by order number. */
export const createOrderRouter = (controller: OrderController): Router => {
  const router = Router();

  router.post('/', validate(createOrderBodySchema), controller.create);
  router.get('/', validate(listOrdersQuerySchema, 'query'), controller.list);
  router.get('/:orderNumber', validate(orderNumberParamSchema, 'params'), controller.get);
  router.patch(
    '/:orderNumber/shipments',
    validate(orderNumberParamSchema, 'params'),
    validate(updateShipmentBodySchema),
    controller.updateShipment,
  );

  return router;
};
