import { Router } from 'express';
import protect from '../middleware/auth.js';
import blockDemoMutations from '../middleware/blockDemoMutations.js';
import {
  initializePayment,
  verifyPayment,
  paystackWebhook,
} from '../controllers/paymentController.js';

const router = Router();

// POST /api/payment/initialize — create a Paystack transaction for a course (blocked in demo mode)
router.post('/initialize', protect, blockDemoMutations, initializePayment);

// GET /api/payment/verify?reference=xxx — verify payment + enroll user (blocked in demo mode)
router.get('/verify', protect, blockDemoMutations, verifyPayment);

// POST /api/payment/webhook — Paystack webhook (no auth, HMAC-validated in controller)
// NOTE: express.raw() middleware is applied to this route in server.js BEFORE express.json()
router.post('/webhook', paystackWebhook);

export default router;
