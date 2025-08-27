import { Router } from 'express';
import { VendorController } from '../controllers/vendors/VendorController';
import { MenuController } from '../controllers/vendors/MenuController';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { 
  createVendorSchema, 
  updateVendorSchema, 
  createMenuItemSchema,
  updateMenuItemSchema,
  updateMenuItemAvailabilitySchema
} from '../validators/vendorValidators';
import { UserRole } from '../types';

const router = Router();
const vendorController = new VendorController();
const menuController = new MenuController();

// Public routes
router.get('/', vendorController.getVendors);
router.get('/:vendorId', vendorController.getVendorById);
router.get('/:vendorId/menu', menuController.getMenuByVendorId);

// Protected routes
router.use(authMiddleware);

// Vendor management
router.post('/', requireRole([UserRole.VENDOR]), validateRequest(createVendorSchema), vendorController.createVendor);
router.get('/my-vendor', requireRole([UserRole.VENDOR]), vendorController.getMyVendor);
router.put('/:vendorId', requireRole([UserRole.VENDOR]), validateRequest(updateVendorSchema), vendorController.updateVendor);
router.get('/:vendorId/analytics', requireRole([UserRole.VENDOR]), vendorController.getVendorAnalytics);

// Menu management
router.get('/:vendorId/menu/categories', menuController.getMenuCategories);
router.post('/:vendorId/menu', requireRole([UserRole.VENDOR]), validateRequest(createMenuItemSchema), menuController.createMenuItem);
router.put('/:vendorId/menu/:itemId', requireRole([UserRole.VENDOR]), validateRequest(updateMenuItemSchema), menuController.updateMenuItem);
router.patch('/:vendorId/menu/:itemId/availability', requireRole([UserRole.VENDOR]), validateRequest(updateMenuItemAvailabilitySchema), menuController.updateMenuItemAvailability);
router.delete('/:vendorId/menu/:itemId', requireRole([UserRole.VENDOR]), menuController.deleteMenuItem);

// Admin routes
router.put('/:vendorId/verify', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), vendorController.verifyVendor);
router.put('/:vendorId/status', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), vendorController.updateVendorStatus);

export default router;