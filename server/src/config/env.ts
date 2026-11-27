import 'dotenv/config';
import { z } from 'zod';

/** Treats empty strings as "not provided" so blank .env entries are optional. */
const optionalString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  CORS_ORIGIN: z.string().default('*'),

  // Phone + OTP auth
  JWT_SECRET: z.string().min(1).default('change-me-in-production'),
  JWT_EXPIRES_IN: z.string().default('30d'),
  OTP_TTL_MINUTES: z.coerce.number().int().positive().default(5),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
  /** Minimum seconds between two OTP requests for the same identifier. */
  OTP_RESEND_SECONDS: z.coerce.number().int().positive().default(30),
  DEV_OTP: optionalString,

  // Purchase confirmation email
  APP_NAME: z.string().default('Marketly'),
  MAIL_FROM: z.string().default('Marketly <no-reply@marketly.example>'),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  SMTP_USER: optionalString,
  SMTP_PASS: optionalString,

  // Razorpay
  RAZORPAY_KEY_ID: optionalString,
  RAZORPAY_KEY_SECRET: optionalString,
  UPI_VPA: z.string().default('9692126239@axl'),

  // Google sign-in (Google Identity Services)
  GOOGLE_CLIENT_ID: optionalString,
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === 'production';
export const isSmtpConfigured = Boolean(env.SMTP_HOST);
export const isRazorpayConfigured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
export const isGoogleAuthConfigured = Boolean(env.GOOGLE_CLIENT_ID);
