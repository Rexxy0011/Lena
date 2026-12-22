import { Router } from 'express';
import protect from '../middleware/auth.js';
import blockDemoMutations from '../middleware/blockDemoMutations.js';
import { syncUser, getMe, becomeEducator, logoutUser } from '../controllers/userController.js';

const router = Router();

router.post('/sync', protect, blockDemoMutations, syncUser);
router.get('/me', protect, getMe);
router.post('/logout', protect, blockDemoMutations, logoutUser);
router.post('/become-educator', protect, blockDemoMutations, becomeEducator);

export default router;
