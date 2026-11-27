export const FREE_SHIPPING_THRESHOLD = 49;
export const STANDARD_SHIPPING = 4.99;

/** Rounds to cents to avoid floating-point drift in totals. */
export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Shipping fee for a vendor subtotal: free over the threshold, flat fee otherwise. */
export function shippingFor(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
}

const ORDER_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Generates a human-friendly, unambiguous order id such as `MKT-7F2K9QPD`. */
export function generateOrderId(): string {
  let code = '';
  for (let index = 0; index < 8; index += 1) {
    code += ORDER_ID_ALPHABET[Math.floor(Math.random() * ORDER_ID_ALPHABET.length)];
  }
  return `MKT-${code}`;
}
