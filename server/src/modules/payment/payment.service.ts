import { createHmac, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import { env, isRazorpayConfigured } from '../../config/env';
import { ValidationError } from '../../errors/AppError';
import { logger } from '../../utils/logger';
import type { CreatePaymentOrderBody, VerifyPaymentBody } from './payment.schemas';
import type { PaymentConfigDto, PaymentOrderDto, PaymentVerificationDto } from './payment.types';

/**
 * Razorpay integration. When credentials are absent the service runs in a
 * clearly-flagged dev mode so the purchase flow stays testable end-to-end:
 * it issues placeholder order ids and skips signature verification.
 */
export class PaymentService {
  private readonly client = isRazorpayConfigured
    ? new Razorpay({
        key_id: env.RAZORPAY_KEY_ID as string,
        key_secret: env.RAZORPAY_KEY_SECRET as string,
      })
    : null;

  getConfig(): PaymentConfigDto {
    return {
      keyId: env.RAZORPAY_KEY_ID ?? null,
      upiVpa: env.UPI_VPA,
      currency: 'INR',
      enabled: isRazorpayConfigured,
    };
  }

  async createOrder(input: CreatePaymentOrderBody): Promise<PaymentOrderDto> {
    const currency = (input.currency ?? 'INR').toUpperCase();
    const amount = Math.round(input.amount * 100);

    if (!this.client) {
      logger.warn('Razorpay keys not configured - issuing a dev-mode payment order');
      return {
        id: `dev_order_${Date.now().toString(36)}`,
        amount,
        currency,
        keyId: null,
        mock: true,
      };
    }

    const order = await this.client.orders.create({
      amount,
      currency,
      ...(input.receipt ? { receipt: input.receipt } : {}),
      ...(input.notes ? { notes: input.notes } : {}),
    });

    return {
      id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
      keyId: env.RAZORPAY_KEY_ID ?? null,
      mock: false,
    };
  }

  verifyPayment(input: VerifyPaymentBody): PaymentVerificationDto {
    if (!this.client) {
      logger.warn('Razorpay keys not configured - skipping signature verification (dev mode)');
      return { verified: true };
    }

    const expected = createHmac('sha256', env.RAZORPAY_KEY_SECRET as string)
      .update(`${input.razorpay_order_id}|${input.razorpay_payment_id}`)
      .digest('hex');

    const provided = input.razorpay_signature;
    const matches =
      expected.length === provided.length &&
      timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(provided, 'utf8'));

    if (!matches) {
      throw new ValidationError('Payment signature verification failed');
    }

    return { verified: true };
  }
}
