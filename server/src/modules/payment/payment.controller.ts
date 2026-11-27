import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import type { CreatePaymentOrderBody, VerifyPaymentBody } from './payment.schemas';
import type { PaymentService } from './payment.service';

/** HTTP adapter for Razorpay checkout: config, order creation, verification. */
export class PaymentController {
  constructor(private readonly service: PaymentService) {}

  config = asyncHandler(async (_req: Request, res: Response) => {
    res.status(200).json(this.service.getConfig());
  });

  createOrder = asyncHandler(async (req: Request, res: Response) => {
    const order = await this.service.createOrder(req.body as CreatePaymentOrderBody);
    res.status(201).json(order);
  });

  verify = asyncHandler(async (req: Request, res: Response) => {
    const result = this.service.verifyPayment(req.body as VerifyPaymentBody);
    res.status(200).json(result);
  });
}
