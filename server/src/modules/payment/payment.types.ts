export interface PaymentConfigDto {
  /** Publishable Razorpay key id, or null when payments are not configured. */
  keyId: string | null;
  /** UPI VPA offered as a pay-by-UPI option. */
  upiVpa: string;
  currency: string;
  /** True when server-side Razorpay credentials are present. */
  enabled: boolean;
}

export interface PaymentOrderDto {
  id: string;
  /** Amount in the smallest currency unit (paise). */
  amount: number;
  currency: string;
  keyId: string | null;
  /** True when issued by the dev fallback because keys are absent. */
  mock: boolean;
}

export interface PaymentVerificationDto {
  verified: boolean;
}
