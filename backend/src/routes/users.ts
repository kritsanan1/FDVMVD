import { Router } from 'express';
import { UserController } from '../controllers/users/UserController';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { updateProfileSchema } from '../validators/userValidators';
import { UserRole } from '../types';
import multer from 'multer';

const router = Router();
const userController = new UserController();
const upload = multer({ dest: 'uploads/' });

// All user routes require authentication
router.use(authMiddleware);

// Profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', validateRequest(updateProfileSchema), userController.updateProfile);
router.post('/profile/image', upload.single('image'), userController.uploadProfileImage);
router.put('/preferences', userController.updatePreferences);
router.delete('/account', userController.deleteAccount);

// Admin only routes
router.get('/list', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), userController.getUsers);
router.put('/:userId/status', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), userController.updateUserStatus);

export default router;