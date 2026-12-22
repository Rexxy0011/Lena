const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Explicitly permitted non-GET endpoints for demo sessions (e.g. logout)
const ALLOWED_DEMO_PATHS = new Set([
  '/api/auth/logout',
]);

// GET endpoints that trigger external API calls or database writes and must stay blocked
const BLOCKED_DEMO_SIDE_EFFECT_PATHS = new Set([
  '/api/payment/verify',
]);

export const DEMO_READ_ONLY_PAYLOAD = {
  success: false,
  code: 'DEMO_READ_ONLY',
  message: 'Demo Admin mode is read-only. Changes are disabled.',
};

/**
 * Strictly enforces read-only access for Demo Admin sessions at the API layer.
 * Must be placed AFTER `protect` so `req.user` is populated.
 */
const blockDemoMutations = (req, res, next) => {
  if (!req.user?.isDemo) {
    return next();
  }

  const fullPath = `${req.baseUrl || ''}${req.path || ''}`.replace(/\/+$/, '') || '/';
  const method = (req.method || '').toUpperCase();

  if (ALLOWED_DEMO_PATHS.has(fullPath)) {
    return next();
  }

  if (BLOCKED_DEMO_SIDE_EFFECT_PATHS.has(fullPath) || !SAFE_METHODS.has(method)) {
    return res.status(403).json(DEMO_READ_ONLY_PAYLOAD);
  }

  return next();
};

export default blockDemoMutations;
