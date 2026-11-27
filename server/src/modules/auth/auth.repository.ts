import type { Customer, OtpCode, PrismaClient } from '@prisma/client';
import type { OtpChannel, OtpPurpose } from './auth.types';

export interface CreateOtpData {
  identifier: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  codeHash: string;
  expiresAt: Date;
}

export interface IdentityFilters {
  phone: string | null;
  email: string | null;
}

/**
 * Persistence for authentication: OTP passcodes plus the shopper profile they
 * unlock.
 */
export class AuthRepository {
  constructor(private readonly db: PrismaClient) {}

  createOtp(data: CreateOtpData): Promise<OtpCode> {
    return this.db.otpCode.create({ data });
  }

  /** Most recent usable (unconsumed, unexpired) passcode for an identifier. */
  findActiveOtp(identifier: string, purpose: OtpPurpose): Promise<OtpCode | null> {
    return this.db.otpCode.findFirst({
      where: { identifier, purpose, consumed: false, expiresAt: { gt: new Date() } },
      orderBy: { id: 'desc' },
    });
  }

  /** Most recent passcode regardless of state - used to enforce resend cooldown. */
  findLatestOtp(identifier: string, purpose: OtpPurpose): Promise<OtpCode | null> {
    return this.db.otpCode.findFirst({
      where: { identifier, purpose },
      orderBy: { id: 'desc' },
    });
  }

  /** Invalidates every outstanding code for an identifier (single active code). */
  async consumeActiveOtps(identifier: string, purpose: OtpPurpose): Promise<void> {
    await this.db.otpCode.updateMany({
      where: { identifier, purpose, consumed: false },
      data: { consumed: true },
    });
  }

  async markConsumed(id: number): Promise<void> {
    await this.db.otpCode.update({ where: { id }, data: { consumed: true } });
  }

  async incrementAttempts(id: number): Promise<void> {
    await this.db.otpCode.update({ where: { id }, data: { attempts: { increment: 1 } } });
  }

  async findCustomerByIdentity({ phone, email }: IdentityFilters): Promise<Customer | null> {
    if (phone) {
      const byPhone = await this.db.customer.findUnique({ where: { phone } });
      if (byPhone) return byPhone;
    }
    if (email) {
      return this.db.customer.findFirst({ where: { email }, orderBy: { id: 'asc' } });
    }
    return null;
  }

  findCustomerById(id: number): Promise<Customer | null> {
    return this.db.customer.findUnique({ where: { id } });
  }

  /**
   * Resolves the shopper for a verified identifier, creating them on first
   * login and filling in any blanks (name / the other contact detail) after.
   */
  async ensureCustomer(identity: IdentityFilters, name?: string): Promise<Customer> {
    const existing = await this.findCustomerByIdentity(identity);

    if (!existing) {
      return this.db.customer.create({
        data: { phone: identity.phone, email: identity.email, name: name ?? null },
      });
    }

    const patch: { name?: string; phone?: string; email?: string } = {};
    if (name && name !== existing.name) patch.name = name;
    if (identity.phone && !existing.phone) patch.phone = identity.phone;
    if (identity.email && !existing.email) patch.email = identity.email;

    if (Object.keys(patch).length === 0) return existing;
    return this.db.customer.update({ where: { id: existing.id }, data: patch });
  }

  async setCustomerPassword(id: number, passwordHash: string): Promise<void> {
    await this.db.customer.update({ where: { id }, data: { passwordHash } });
  }
}
