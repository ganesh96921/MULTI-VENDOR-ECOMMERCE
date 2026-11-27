import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import type { AuthController } from './auth.controller';
import {
  googleLoginBodySchema,
  passwordLoginBodySchema,
  requestOtpBodySchema,
  resetPasswordBodySchema,
  verifyOtpBodySchema,
} from './auth.schemas';

/** Mounted at `/auth`. Customer authentication (OTP, password, Google, reset). */
export const createAuthRouter = (controller: AuthController): Router => {
  const router = Router();

  router.get('/config', controller.config);
  router.post('/otp/request', validate(requestOtpBodySchema), controller.requestOtp);
  router.post('/otp/verify', validate(verifyOtpBodySchema), controller.verifyOtp);
  router.post('/password/login', validate(passwordLoginBodySchema), controller.passwordLogin);
  router.post('/password/reset', validate(resetPasswordBodySchema), controller.resetPassword);
  router.post('/google', validate(googleLoginBodySchema), controller.googleLogin);
  router.get('/me', authenticate, controller.me);

  return router;
};
