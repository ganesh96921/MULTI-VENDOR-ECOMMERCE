import { z } from 'zod';

/** Phone number or email address - resolved to a channel in the service. */
const identifierSchema = z
  .string()
  .trim()
  .min(3, 'Enter your mobile number or email address')
  .max(190, 'That address is too long');

const purposeSchema = z.enum(['login', 'reset']).default('login');

const codeSchema = z.string().trim().regex(/^[0-9]{6}$/u, 'Enter the 6-digit code we sent you');

const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[A-Za-z]/u, 'Include at least one letter')
  .regex(/[0-9]/u, 'Include at least one number');

const nameField = z.string().trim().min(1).max(120).optional();

export const requestOtpBodySchema = z.object({
  identifier: identifierSchema,
  purpose: purposeSchema,
  name: nameField,
});

export const verifyOtpBodySchema = z.object({
  identifier: identifierSchema,
  code: codeSchema,
  purpose: purposeSchema,
  name: nameField,
});

export const passwordLoginBodySchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, 'Enter your password'),
});

export const resetPasswordBodySchema = z.object({
  resetToken: z.string().min(1),
  password: passwordSchema,
  confirmPassword: z.string().min(1),
}).refine((value) => value.password === value.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const googleLoginBodySchema = z.object({
  credential: z.string().min(20, 'Missing Google credential'),
});

export type RequestOtpBody = z.infer<typeof requestOtpBodySchema>;
export type VerifyOtpBody = z.infer<typeof verifyOtpBodySchema>;
export type PasswordLoginBody = z.infer<typeof passwordLoginBodySchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordBodySchema>;
export type GoogleLoginBody = z.infer<typeof googleLoginBodySchema>;
