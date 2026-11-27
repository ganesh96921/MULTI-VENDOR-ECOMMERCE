import { Router } from 'express';
import { validate } from '../../middleware/validate';
import type { PaymentController } from './payment.controller';
import { createPaymentOrderBodySchema, verifyPaymentBodySchema } from './payment.schemas';

/** Mounted at `/payments`. Razorpay order + signature verification. */
export const createPaymentRouter = (controller: PaymentController): Router => {
  const router = Router();

  router.get('/config', controller.config);
  router.post('/razorpay/order', validate(createPaymentOrderBodySchema), controller.createOrder);
  router.post('/razorpay/verify', validate(verifyPaymentBodySchema), controller.verify);

  return router;
};
