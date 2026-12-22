import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const DEMO_TOKEN_TYPE = 'demo-admin';
export const DEMO_TOKEN_ISSUER = 'lena-api';
export const DEMO_TOKEN_AUDIENCE = 'lena-demo-admin';
export const DEMO_TOKEN_TTL_SECONDS = 2 * 60 * 60; // 2 hours

export const isDemoAdminEnabled = () => process.env.ENABLE_DEMO_ADMIN === 'true';

/**
 * Resolves the server-side HS256 signing secret for short-lived Demo Admin JWTs.
 * Uses DEMO_JWT_SECRET when provided, or derives a server-only HMAC key from
 * existing private credentials so deployments never fall back to a hardcoded string.
 */
const getDemoJwtSecret = () => {
  if (process.env.DEMO_JWT_SECRET && process.env.DEMO_JWT_SECRET.trim().length >= 16) {
    return process.env.DEMO_JWT_SECRET.trim();
  }

  const privateSeed = process.env.FIREBASE_PRIVATE_KEY || process.env.PAYSTACK_SECRET_KEY;
  if (!privateSeed) {
    throw new Error('DEMO_JWT_SECRET or server private credential is required to sign demo tokens.');
  }

  return crypto
    .createHmac('sha256', privateSeed)
    .update('lena-demo-admin-jwt-signing-key-v1')
    .digest('hex');
};

/**
 * Signs a short-lived (2h) read-only Demo Admin JWT.
 */
export const signDemoAdminToken = (demoUser) => {
  const payload = {
    uid: demoUser.uid,
    email: demoUser.email,
    name: demoUser.name,
    isEducator: true,
    isDemo: true,
    type: DEMO_TOKEN_TYPE,
  };

  const token = jwt.sign(payload, getDemoJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: DEMO_TOKEN_TTL_SECONDS,
    issuer: DEMO_TOKEN_ISSUER,
    audience: DEMO_TOKEN_AUDIENCE,
  });

  return {
    token,
    expiresIn: DEMO_TOKEN_TTL_SECONDS,
    expiresAt: Date.now() + DEMO_TOKEN_TTL_SECONDS * 1000,
  };
};

/**
 * Inspects whether a bearer token is a Demo Admin JWT and verifies it.
 * Returns:
 *   { isDemoToken: false } when the token is not a demo JWT (e.g. normal Firebase ID token)
 *   { isDemoToken: true, valid: true, payload } when valid
 *   { isDemoToken: true, valid: false, reason } when expired/tampered/disabled
 */
export const inspectAndVerifyDemoToken = (token) => {
  let decodedComplete = null;
  try {
    decodedComplete = jwt.decode(token, { complete: true });
  } catch {
    return { isDemoToken: false };
  }

  const isDemoCandidate =
    decodedComplete?.header?.alg === 'HS256' &&
    decodedComplete?.payload?.type === DEMO_TOKEN_TYPE;

  if (!isDemoCandidate) {
    return { isDemoToken: false };
  }

  if (!isDemoAdminEnabled()) {
    return { isDemoToken: true, valid: false, reason: 'disabled' };
  }

  try {
    const payload = jwt.verify(token, getDemoJwtSecret(), {
      algorithms: ['HS256'],
      issuer: DEMO_TOKEN_ISSUER,
      audience: DEMO_TOKEN_AUDIENCE,
    });

    if (payload.type !== DEMO_TOKEN_TYPE || payload.isDemo !== true) {
      return { isDemoToken: true, valid: false, reason: 'invalid_claims' };
    }

    return { isDemoToken: true, valid: true, payload };
  } catch (err) {
    return {
      isDemoToken: true,
      valid: false,
      reason: err.name === 'TokenExpiredError' ? 'expired' : 'invalid',
    };
  }
};
