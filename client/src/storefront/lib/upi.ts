export interface UpiPaymentParams {
  /** Payee VPA, e.g. 9692126239@axl */
  vpa: string;
  /** Payee display name shown inside the UPI app. */
  payeeName: string;
  amount: number;
  currency?: string;
  /** Free-text transaction note. */
  note?: string;
  /** Optional merchant transaction reference. */
  transactionRef?: string;
}

/**
 * Builds a `upi://pay` intent URI (NPCI spec). Opening this on a device with a
 * UPI app installed (Google Pay, PhonePe, Paytm, …) prefills the transfer.
 */
export function buildUpiUri(params: UpiPaymentParams): string {
  const currency = (params.currency ?? 'INR').toUpperCase();
  const query = [
    `pa=${encodeURIComponent(params.vpa)}`,
    `pn=${encodeURIComponent(params.payeeName)}`,
    `am=${params.amount.toFixed(2)}`,
    `cu=${currency}`,
    params.note ? `tn=${encodeURIComponent(params.note)}` : '',
    params.transactionRef ? `tr=${encodeURIComponent(params.transactionRef)}` : '',
  ]
    .filter(Boolean)
    .join('&');

  return `upi://pay?${query}`;
}

/** Renders the UPI intent as a scannable QR image (no client-side dependency). */
export function upiQrSrc(uri: string, size = 240): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(uri)}`;
}
