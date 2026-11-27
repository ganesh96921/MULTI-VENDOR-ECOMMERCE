import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import type {
  GoogleLoginBody,
  PasswordLoginBody,
  RequestOtpBody,
  ResetPasswordBody,
  VerifyOtpBody,
} from './auth.schemas';
import type { AuthService } from './auth.service';

/** HTTP adapter for customer authentication (OTP, password, Google, reset). */
export class AuthController {
  constructor(private readonly service: AuthService) {}

  config = asyncHandler(async (_req: Request, res: Response) => {
    res.status(200).json(this.service.getConfig());
  });

  requestOtp = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.requestOtp(req.body as RequestOtpBody);
    res.status(200).json(result);
  });

  verifyOtp = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.verifyOtp(req.body as VerifyOtpBody);
    res.status(200).json(result);
  });

  passwordLogin = asyncHandler(async (req: Request, res: Response) => {
    const session = await this.service.loginWithPassword(req.body as PasswordLoginBody);
    res.status(200).json(session);
  });

  googleLogin = asyncHandler(async (req: Request, res: Response) => {
    const session = await this.service.loginWithGoogle((req.body as GoogleLoginBody).credential);
    res.status(200).json(session);
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.resetPassword(req.body as ResetPasswordBody);
    res.status(200).json(result);
  });

  me = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.service.getMe(req.auth?.id ?? 0);
    res.status(200).json(user);
  });
}
