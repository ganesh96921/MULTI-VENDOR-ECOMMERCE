export interface Category {
  id: string;
  slug: string;
  name: string;
  imagePrompt: string;
}

export interface Vendor {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  logoPrompt: string;
  bannerPrompt: string;
  rating: number;
  reviewCount: number;
  followersCount: number;
  positiveFeedbackPct: number;
  productCount: number;
  verified: boolean;
  sinceYear: number;
  location: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  vendorId: string;
  categorySlug: string;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  imagePrompt: string;
  deliveryEstimate: string;
  freeDelivery: boolean;
  badges?: string[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imagePrompt: string;
}

export interface PromoCard {
  id: string;
  label: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  imagePrompt: string;
}

export interface CartItem {
  /** Stable identity across the cart = productId + variant. */
  lineId: string;
  productId: string;
  variant?: string;
  title: string;
  price: number;
  image: string;
  vendorId: string;
  vendorName: string;
  quantity: number;
}

export type SuggestionKind = 'product' | 'category';

export interface SearchSuggestion {
  id: string;
  kind: SuggestionKind;
  label: string;
  sublabel?: string;
  /** Route the suggestion navigates to (product or category page). */
  href: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface OrderLine {
  id: number;
  productId: string;
  variant?: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  vendorId: string;
  vendorName: string;
  lineTotal: number;
}

/** A single vendor's fulfilment within a multi-vendor order. */
export interface VendorShipment {
  vendorId: string;
  vendorName: string;
  items: OrderLine[];
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  trackingNumber: string;
  estimatedDelivery: string;
}

/** Compact return record attached to an order. */
export interface ReturnSummary {
  reference: string;
  orderItemId: number | null;
  reason: string;
  status: string;
  refundAmount: number;
  refundMethod: string;
  createdAt: string;
}

export interface Order {
  /** Customer-facing order number; doubles as the id used in storefront URLs. */
  id: string;
  orderNumber: string;
  placedAt: string;
  customerName: string;
  email: string;
  phone: string | null;
  address: string;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatus;
  shipments: VendorShipment[];
  returns: ReturnSummary[];
  itemsTotal: number;
  shippingTotal: number;
  grandTotal: number;
  currency: string;
}

/** Full return record returned by `/returns`. */
export interface ReturnRequestDto {
  reference: string;
  orderNumber: string;
  orderId: number;
  orderItemId: number | null;
  reason: string;
  status: string;
  refundAmount: number;
  refundMethod: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: number;
  phone: string | null;
  name: string | null;
  email: string | null;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

/** The login identifier the customer entered (mobile number or email). */
export type OtpChannel = 'phone' | 'email';
export type OtpPurpose = 'login' | 'reset';

export interface OtpRequestResult {
  identifier: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  expiresInSeconds: number;
  /** Seconds the customer must wait before requesting another code. */
  resendAfterSeconds: number;
  /** Present only when a fixed dev OTP is configured. */
  devCode?: string;
}

/** Proof returned once a reset OTP is verified; lets the client set a password. */
export interface ResetChallenge {
  resetToken: string;
}

export interface MessageResult {
  message: string;
}

/** Public auth settings returned by the API (no secrets). */
export interface GoogleAuthConfig {
  googleClientId: string | null;
  googleEnabled: boolean;
}

export interface PaymentConfig {
  keyId: string | null;
  /** UPI VPA offered as a pay-by-UPI option. */
  upiVpa: string;
  currency: string;
  enabled: boolean;
}

export interface PaymentOrder {
  id: string;
  /** Amount in the smallest currency unit (paise). */
  amount: number;
  currency: string;
  keyId: string | null;
  mock: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
}
