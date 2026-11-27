import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { env, isGoogleAuthConfigured, isProduction } from '../../config/env';
import { ValidationError } from '../../errors/AppError';
import { logger } from '../../utils/logger';
import { sendMail } from '../../utils/mailer';
import { hashPassword, verifyPassword } from '../../utils/passwords';
import { signResetToken, signSessionToken, verifyResetToken } from '../../utils/tokens';
import { buildOtpEmail } from './auth.email';
import { verifyGoogleIdToken } from './google';
import type { AuthRepository, IdentityFilters } from './auth.repository';
import type { PasswordLoginBody, RequestOtpBody, ResetPasswordBody, VerifyOtpBody } from './auth.schemas';
import type {
  AuthSessionDto,
  AuthUserDto,
  GoogleAuthConfig,
  MessageResult,
  OtpChannel,
  OtpPurpose,
  OtpRequestResult,
  ResetChallengeDto,
} from './auth.types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const PHONE_RE = /^\+?[0-9]{7,15}$/u;

/** Salted SHA-256 over identifier + code. Passcodes are never stored in the clear. */
const hashCode = (identifier: string, code: string): string =>
  createHash('sha256').update(`${identifier}:${code}:${env.JWT_SECRET}`).digest('hex');

const safeEqual = (a: string, b: string): boolean => {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
};

/** Masks all but the last four characters, for safe log output. */
const mask = (value: string): string => (value.length <= 4 ? '****' : `${'*'.repeat(value.length - 4)}${value.slice(-4)}`);

interface Identity extends IdentityFilters {
  /** Canonical identifier used for OTP storage (lower-cased email, raw phone). */
  identifier: string;
  channel: OtpChannel;
}

/** Resolves a raw login identifier (phone or email) into a canonical identity. */
const identify = (raw: string): Identity => {
  const value = raw.trim();

  if (value.includes('@')) {
    const email = value.toLowerCase();
    if (!EMAIL_RE.test(email)) throw new ValidationError('Enter a valid email address');
    return { identifier: email, channel: 'email', email, phone: null };
  }

  if (!PHONE_RE.test(value)) {
    throw new ValidationError('Enter a valid mobile number or email address');
  }
  return { identifier: value, channel: 'phone', email: null, phone: value };
};

const toUserDto = (customer: {
  id: number;
  phone: string | null;
  name: string | null;
  email: string | null;
}): AuthUserDto => ({
  id: customer.id,
  phone: customer.phone,
  name: customer.name,
  email: customer.email,
});

/**
 * Customer authentication: passwordless OTP (phone or email), optional password
 * login, and OTP-verified password reset. OTPs are generated server-side,
 * stored hashed, and never exposed to the client or the logs.
 */
export class AuthService {
  constructor(private readonly repository: AuthRepository) {}

  private generateCode(): string {
    // A fixed dev code is only honoured outside production.
    if (!isProduction && env.DEV_OTP) return env.DEV_OTP;
    return randomInt(100000, 1000000).toString();
  }

  /** Delivers the code to the customer. The code is never logged. */
  private async deliverOtp(identity: Identity, code: string, purpose: OtpPurpose): Promise<void> {
    if (identity.channel === 'email') {
      const message = buildOtpEmail({
        appName: env.APP_NAME,
        code,
        ttlMinutes: env.OTP_TTL_MINUTES,
        purpose,
      });
      await sendMail({ to: identity.identifier, ...message });
      return;
    }

    // SMS delivery needs a gateway (Twilio/MSG91/etc.) which is not configured
    // in this deployment. The code is intentionally not written to the logs.
    logger.warn(`[sms:unconfigured] OTP dispatch requested for ${mask(identity.identifier)}`);
  }

  async requestOtp(input: RequestOtpBody): Promise<OtpRequestResult> {
    const identity = identify(input.identifier);
    const purpose = input.purpose;

    if (purpose === 'reset') {
      const customer = await this.repository.findCustomerByIdentity(identity);
      if (!customer) {
        throw new ValidationError('No account found for that mobile number or email address.');
      }
    }

    // Abuse protection: enforce a cool-down between consecutive requests.
    const latest = await this.repository.findLatestOtp(identity.identifier, purpose);
    if (latest) {
      const elapsedMs = Date.now() - latest.createdAt.getTime();
      const cooldownMs = env.OTP_RESEND_SECONDS * 1000;
      if (elapsedMs < cooldownMs) {
        const wait = Math.ceil((cooldownMs - elapsedMs) / 1000);
        throw new ValidationError(`Please wait ${wait}s before requesting another code.`);
      }
    }

    // Only one code may be active per identifier + purpose.
    await this.repository.consumeActiveOtps(identity.identifier, purpose);

    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + env.OTP_TTL_MINUTES * 60_000);

    await this.repository.createOtp({
      identifier: identity.identifier,
      channel: identity.channel,
      purpose,
      codeHash: hashCode(identity.identifier, code),
      expiresAt,
    });

    await this.deliverOtp(identity, code, purpose);

    return {
      identifier: identity.identifier,
      channel: identity.channel,
      purpose,
      expiresInSeconds: env.OTP_TTL_MINUTES * 60,
      resendAfterSeconds: env.OTP_RESEND_SECONDS,
      ...(!isProduction && env.DEV_OTP ? { devCode: env.DEV_OTP } : {}),
    };
  }

  async verifyOtp(input: VerifyOtpBody): Promise<AuthSessionDto | ResetChallengeDto> {
    const identity = identify(input.identifier);
    const purpose = input.purpose;

    const record = await this.repository.findActiveOtp(identity.identifier, purpose);
    if (!record) {
      throw new ValidationError('Your code has expired or is no longer valid. Request a new one.');
    }

    const isDevCode = !isProduction && env.DEV_OTP !== undefined && input.code === env.DEV_OTP;
    const matches = isDevCode || safeEqual(record.codeHash, hashCode(identity.identifier, input.code));

    if (!matches) {
      const attempts = record.attempts + 1;
      await this.repository.incrementAttempts(record.id);
      if (attempts >= env.OTP_MAX_ATTEMPTS) {
        await this.repository.markConsumed(record.id);
        throw new ValidationError('Too many incorrect attempts. This code is now invalid - request a new one.');
      }
      const left = env.OTP_MAX_ATTEMPTS - attempts;
      throw new ValidationError(`That code is incorrect. ${left} ${left === 1 ? 'attempt' : 'attempts'} remaining.`);
    }

    await this.repository.markConsumed(record.id);

    if (purpose === 'reset') {
      const customer = await this.repository.findCustomerByIdentity(identity);
      if (!customer) {
        throw new ValidationError('No account found for that mobile number or email address.');
      }
      return { resetToken: signResetToken(customer.id) };
    }

    const customer = await this.repository.ensureCustomer(identity, input.name);
    const token = signSessionToken({ sub: customer.id, phone: customer.phone });
    return { token, user: toUserDto(customer) };
  }

  async loginWithPassword(input: PasswordLoginBody): Promise<AuthSessionDto> {
    const identity = identify(input.identifier);
    const customer = await this.repository.findCustomerByIdentity(identity);

    if (!customer || !customer.passwordHash) {
      throw new ValidationError('No password is set for this account. Sign in with an OTP or reset your password.');
    }

    const ok = await verifyPassword(input.password, customer.passwordHash);
    if (!ok) {
      throw new ValidationError('Incorrect password. Try again, or use Forgot password.');
    }

    const token = signSessionToken({ sub: customer.id, phone: customer.phone });
    return { token, user: toUserDto(customer) };
  }

  async resetPassword(input: ResetPasswordBody): Promise<MessageResult> {
    let customerId: number;
    try {
      customerId = verifyResetToken(input.resetToken);
    } catch {
      throw new ValidationError('Your reset session has expired. Please verify a new code.');
    }

    const customer = await this.repository.findCustomerById(customerId);
    if (!customer) {
      throw new ValidationError('Account not found.');
    }

    const passwordHash = await hashPassword(input.password);
    await this.repository.setCustomerPassword(customer.id, passwordHash);

    return { message: 'Your password has been reset. You can now sign in with your new password.' };
  }

  async getMe(userId: number): Promise<AuthUserDto> {
    const customer = await this.repository.findCustomerById(userId);
    if (!customer) {
      throw new ValidationError('Session refers to an unknown user');
    }
    return toUserDto(customer);
  }

  /** Public auth configuration consumed by the browser. */
  getConfig(): GoogleAuthConfig {
    return {
      googleClientId: env.GOOGLE_CLIENT_ID ?? null,
      googleEnabled: isGoogleAuthConfigured,
    };
  }

  /** Signs in (or registers) a customer from a verified Google ID token. */
  async loginWithGoogle(credential: string): Promise<AuthSessionDto> {
    const profile = await verifyGoogleIdToken(credential);
    const customer = await this.repository.ensureCustomer(
      { phone: null, email: profile.email },
      profile.name ?? undefined,
    );
    const token = signSessionToken({ sub: customer.id, phone: customer.phone });
    return { token, user: toUserDto(customer) };
  }
}
