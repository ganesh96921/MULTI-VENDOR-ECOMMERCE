export type OtpChannel = 'phone' | 'email';
export type OtpPurpose = 'login' | 'reset';

export interface AuthUserDto {
  id: number;
  phone: string | null;
  name: string | null;
  email: string | null;
}

export interface AuthTokenPayload {
  sub: number;
  phone: string | null;
}

/** Returned by verify: a signed session token plus the resolved user. */
export interface AuthSessionDto {
  token: string;
  user: AuthUserDto;
}

/** Returned after a reset OTP is verified: proof to set a new password. */
export interface ResetChallengeDto {
  resetToken: string;
}

export interface OtpRequestResult {
  /** The phone number or email the code was sent to. */
  identifier: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  expiresInSeconds: number;
  /** Seconds the client must wait before requesting another code. */
  resendAfterSeconds: number;
  /** Present only when a fixed dev OTP is configured (never in production). */
  devCode?: string;
}

export interface MessageResult {
  message: string;
}

/** Public auth settings the browser needs (no secrets). */
export interface GoogleAuthConfig {
  /** Google OAuth client ID, or null when Google sign-in is not configured. */
  googleClientId: string | null;
  googleEnabled: boolean;
}
