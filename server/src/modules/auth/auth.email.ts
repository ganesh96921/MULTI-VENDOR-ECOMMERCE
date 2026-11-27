import type { MailMessage } from '../../utils/mailer';

interface OtpEmailInput {
  appName: string;
  code: string;
  ttlMinutes: number;
  purpose: 'login' | 'reset';
}

/**
 * Builds the OTP / password-reset email. The code only ever travels to the
 * customer's own inbox - it is never returned to the client or written to logs.
 */
export const buildOtpEmail = ({ appName, code, ttlMinutes, purpose }: OtpEmailInput): Omit<MailMessage, 'to'> => {
  const heading = purpose === 'reset' ? 'Reset your password' : 'Your sign-in code';
  const lead =
    purpose === 'reset'
      ? 'Use the code below to verify your identity and set a new password.'
      : 'Use the code below to sign in to your account.';

  const subject = purpose === 'reset' ? `${appName} password reset code` : `${appName} sign-in code`;
  const text = `${heading}\n\n${lead}\n\nCode: ${code}\n\nThis code expires in ${ttlMinutes} minutes. If you did not request it, you can ignore this email.`;

  const html = `<!doctype html>
<html>
  <body style="margin:0;background:#f6f7f9;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:520px;margin:0 auto;padding:32px 16px;">
      <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;padding:32px;">
        <p style="margin:0 0 4px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#4f46e5;">${appName}</p>
        <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">${heading}</h1>
        <p style="margin:0 0 20px;font-size:14px;color:#475569;">${lead}</p>
        <p style="margin:0 0 20px;font-size:32px;font-weight:700;letter-spacing:.35em;color:#0f172a;">${code}</p>
        <p style="margin:0;font-size:13px;color:#64748b;">This code expires in ${ttlMinutes} minutes. If you did not request it, you can safely ignore this email.</p>
      </div>
      <p style="margin:16px 0 0;text-align:center;font-size:12px;color:#94a3b8;">Sent by ${appName}. Please do not reply to this message.</p>
    </div>
  </body>
</html>`;

  return { subject, text, html };
};
