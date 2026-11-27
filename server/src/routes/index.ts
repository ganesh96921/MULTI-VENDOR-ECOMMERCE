import { Router } from 'express';
import type { Controllers } from '../container';
import { createAuthRouter } from '../modules/auth/auth.routes';
import { createCategoryRouter } from '../modules/category/category.routes';
import { createOrderRouter } from '../modules/order/order.routes';
import { createPaymentRouter } from '../modules/payment/payment.routes';
import { createProductRouter } from '../modules/product/product.routes';
import { createReturnRouter } from '../modules/return/return.routes';

/** Assembles the versioned v1 API surface. */
export const createApiRouter = ({
  productController,
  categoryController,
  authController,
  orderController,
  paymentController,
  returnController,
}: Controllers): Router => {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.status(200).json({ data: { status: 'ok' } });
  });

  router.use('/auth', createAuthRouter(authController));
  router.use('/categories', createCategoryRouter(categoryController));
  router.use('/orders', createOrderRouter(orderController));
  router.use('/payments', createPaymentRouter(paymentController));
  router.use('/returns', createReturnRouter(returnController));
  router.use('/vendors/:vendorId/products', createProductRouter(productController));

  return router;
};
