import { Router } from 'express';
import protect from '../middleware/auth.js';
import requireEducator from '../middleware/requireEducator.js';
import blockDemoMutations from '../middleware/blockDemoMutations.js';
import {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  rateCourse,
} from '../controllers/courseController.js';

const router = Router();

// Public routes
router.get('/', getAllCourses);
router.get('/:id', getCourseById); // protect is optional — handled inside controller

// Educator-only mutating routes (strictly blocked for demo admin sessions)
router.post('/', protect, requireEducator, blockDemoMutations, createCourse);
router.put('/:id', protect, requireEducator, blockDemoMutations, updateCourse);
router.delete('/:id', protect, requireEducator, blockDemoMutations, deleteCourse);

// Enrolled student mutating route (strictly blocked for demo admin sessions)
router.post('/:id/rate', protect, blockDemoMutations, rateCourse);

export default router;
