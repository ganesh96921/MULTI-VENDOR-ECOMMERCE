import nodemailer, { type Transporter } from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env';
import { logger } from './logger';

let transporter: Transporter | null = null;

/**
 * Lazily builds the SMTP transport. When SMTP is not configured the mailer
 * degrades to console output so local development never blocks a purchase.
 */
const getTransporter = (): Transporter | null => {
  if (!isSmtpConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
};

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Sends an email. Delivery failures are logged but never thrown, so a broken
 * mail provider can't roll back an otherwise successful order.
 */
export const sendMail = async (message: MailMessage): Promise<void> => {
  const transport = getTransporter();

  if (!transport) {
    logger.info(`[mail:console] -> ${message.to} | ${message.subject}`);
    logger.info(`[mail:console] body: ${message.text}`);
    return;
  }

  try {
    await transport.sendMail({ from: env.MAIL_FROM, ...message });
    logger.info(`Email sent to ${message.to} ("${message.subject}")`);
  } catch (error) {
    logger.error(`Failed to send email to ${message.to}`, {
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
