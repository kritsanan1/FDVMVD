import { Router } from 'express';
import { UserController } from '../controllers/users/UserController';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { updateProfileSchema } from '../validators/userValidators';
import { UserRole } from '../types';

const router = Router();
const userController = new UserController();

// All user routes require authentication
router.use(authMiddleware);

// Profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', validateRequest(updateProfileSchema), userController.updateProfile);

// Admin only routes
router.get('/list', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), userController.getUsers);
router.put('/:userId/status', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), userController.updateUserStatus);

export default router;