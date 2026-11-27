/**
 * Runtime configuration resolved from Vite env vars.
 * See `client/.env.example` for the available keys.
 */
// const rawApiUrl = import.meta.env.VITE_API_URL;

// export const API_BASE_URL: string = (rawApiUrl && rawApiUrl.trim().length > 0
//   ? rawApiUrl
//   : 'http://localhost:4000/api/v1'
// ).replace(/\/+$/, '');
const rawApiUrl = import.meta.env.VITE_API_URL;

export const API_BASE_URL: string = (rawApiUrl && rawApiUrl.trim().length > 0
  ? rawApiUrl
  : 'http://localhost:4000/api/v1'
).replace(/\/+$/, '');
const rawVendorId = import.meta.env.VITE_VENDOR_ID;

export const VENDOR_ID: string =
  rawVendorId && rawVendorId.trim().length > 0 ? rawVendorId.trim() : '1';
