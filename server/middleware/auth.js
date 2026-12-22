import { auth, db } from '../config/firebase.js';
import { inspectAndVerifyDemoToken } from '../utils/demoToken.js';

/**
 * Verifies the Bearer token from the Authorization header.
 * Supports:
 *   1. Short-lived signed Demo Admin JWTs (verified against env flag + Firestore demo user record)
 *   2. Standard Firebase ID tokens for real users
 * Sets req.user = { uid, email, name, isDemo, ... } on success.
 */
const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = header.split('Bearer ')[1]?.trim();
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  // 1. Check if token is a signed Demo Admin JWT
  const demoCheck = inspectAndVerifyDemoToken(token);
  if (demoCheck.isDemoToken) {
    if (!demoCheck.valid) {
      if (demoCheck.reason === 'disabled') {
        return res.status(403).json({ success: false, message: 'Demo admin mode is disabled.' });
      }
      return res.status(401).json({
        success: false,
        code: 'DEMO_SESSION_EXPIRED',
        message: 'Demo Admin session expired. Please start a new demo session.',
      });
    }

    try {
      const { uid, email, name } = demoCheck.payload;
      const userDoc = await db.collection('users').doc(uid).get();

      // Double-check against Firestore user record that this is genuinely the sandboxed demo admin
      if (!userDoc.exists || userDoc.data().isDemo !== true || userDoc.data().isEducator !== true) {
        return res.status(401).json({ success: false, message: 'Invalid demo admin session' });
      }

      req.user = {
        uid,
        email: userDoc.data().email || email,
        name: userDoc.data().name || name,
        isEducator: true,
        isDemo: true,
      };
      return next();
    } catch (err) {
      console.error('Demo token verification error:', err.message);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  // 2. Standard Firebase ID token verification for real users
  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = {
      ...decoded,
      isDemo: Boolean(decoded.isDemo),
    };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export default protect;
