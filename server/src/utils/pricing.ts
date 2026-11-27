/** Rounds to two decimals, avoiding binary floating-point drift. */
export const roundCurrency = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

/** Free shipping above this per-vendor subtotal; flat rate below it. */
export const FREE_SHIPPING_THRESHOLD = 49;
export const STANDARD_SHIPPING = 4.99;

export const shippingFor = (subtotal: number): number =>
  subtotal >= FREE_SHIPPING_THRESHOLD || subtotal <= 0 ? 0 : STANDARD_SHIPPING;
