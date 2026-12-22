import { rateLimit } from 'express-rate-limit';

/**
 * Dedicated rate limiter for the public 1-click Demo Admin login endpoint.
 */
const demoLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // max 15 demo login requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many demo login attempts. Please try again in a few minutes.',
  },
});

export default demoLoginLimiter;
