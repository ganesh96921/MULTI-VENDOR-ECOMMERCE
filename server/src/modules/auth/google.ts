import { createPublicKey, createVerify, type JsonWebKey } from 'node:crypto';
import { env } from '../../config/env';
import { ValidationError } from '../../errors/AppError';

/**
 * Verifies Google Identity Services ID tokens (JWTs) locally against Google's
 * published JWKS - no third-party dependency and no trust in the caller.
 */
const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const VALID_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);

interface GoogleJwk extends JsonWebKey {
  kid: string;
}

export interface GoogleProfile {
  sub: string;
  email: string;
  name: string | null;
  picture: string | null;
  emailVerified: boolean;
}

let jwksCache: { keys: Map<string, GoogleJwk>; expiresAt: number } | null = null;

const loadGoogleKeys = async (): Promise<Map<string, GoogleJwk>> => {
  const now = Date.now();
  if (jwksCache && jwksCache.expiresAt > now) return jwksCache.keys;

  const response = await fetch(JWKS_URL);
  if (!response.ok) throw new ValidationError('Google sign-in is temporarily unavailable. Please try again.');

  const cacheControl = response.headers.get('cache-control') ?? '';
  const maxAgeSeconds = Number(/max-age=(\d+)/u.exec(cacheControl)?.[1] ?? 3600);
  const body = (await response.json()) as { keys: GoogleJwk[] };

  const keys = new Map(body.keys.map((key) => [key.kid, key]));
  jwksCache = { keys, expiresAt: now + maxAgeSeconds * 1000 };
  return keys;
};

const decodeSegment = <T>(segment: string): T =>
  JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')) as T;

interface GoogleIdTokenClaims {
  iss: string;
  aud: string;
  exp: number;
  sub: string;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
}

export const verifyGoogleIdToken = async (credential: string): Promise<GoogleProfile> => {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new ValidationError('Google sign-in is not configured on this server.');
  }

  const segments = credential.split('.');
  if (segments.length !== 3) throw new ValidationError('That Google credential is not valid.');
  const [encodedHeader, encodedPayload, encodedSignature] = segments;

  const header = decodeSegment<{ alg?: string; kid?: string }>(encodedHeader);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new ValidationError('That Google credential is not valid.');
  }

  const keys = await loadGoogleKeys();
  const jwk = keys.get(header.kid);
  if (!jwk) throw new ValidationError('Could not verify your Google sign-in. Please try again.');

  const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${encodedHeader}.${encodedPayload}`);
  verifier.end();

  if (!verifier.verify(publicKey, Buffer.from(encodedSignature, 'base64url'))) {
    throw new ValidationError('Could not verify your Google sign-in. Please try again.');
  }

  const claims = decodeSegment<GoogleIdTokenClaims>(encodedPayload);

  if (!VALID_ISSUERS.has(claims.iss)) throw new ValidationError('Unexpected Google token issuer.');
  if (claims.aud !== env.GOOGLE_CLIENT_ID) {
    throw new ValidationError('That Google credential was issued for a different application.');
  }
  if (claims.exp * 1000 < Date.now()) {
    throw new ValidationError('Your Google sign-in expired. Please try again.');
  }
  if (!claims.email) {
    throw new ValidationError('Your Google account did not share an email address.');
  }

  return {
    sub: claims.sub,
    email: claims.email.toLowerCase(),
    name: claims.name?.trim() || null,
    picture: claims.picture ?? null,
    emailVerified: claims.email_verified === true || claims.email_verified === 'true',
  };
};
