import { Router } from 'express';
import protect from '../middleware/auth.js';
import requireEducator from '../middleware/requireEducator.js';
import blockDemoMutations from '../middleware/blockDemoMutations.js';
import demoLoginLimiter from '../middleware/demoRateLimiter.js';
import {
  demoLogin,
  getDashboard,
  getEducatorCourses,
  getEnrolledStudents,
} from '../controllers/educatorController.js';

const router = Router();

// Public, rate-limited 1-click Read-Only Demo Admin login (gated by ENABLE_DEMO_ADMIN=true)
router.post('/demo-login', demoLoginLimiter, demoLogin);

// All remaining educator/admin routes require auth + educator role + read-only demo guard
router.use(protect, requireEducator, blockDemoMutations);

// GET /api/educator/dashboard — earnings, course count, recent students
router.get('/dashboard', getDashboard);

// GET /api/educator/courses — all courses created by this educator
router.get('/courses', getEducatorCourses);

// GET /api/educator/students — list of enrolled students across all educator's courses
router.get('/students', getEnrolledStudents);

export default router;
