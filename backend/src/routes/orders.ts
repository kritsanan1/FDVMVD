import { Router } from 'express';
import { OrderController } from '../controllers/orders/OrderController';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { 
  createOrderSchema, 
  updateOrderStatusSchema, 
  assignDeliveryPersonSchema,
  getOrdersQuerySchema 
} from '../validators/orderValidators';
import { UserRole } from '../types';

const router = Router();
const orderController = new OrderController();

// All order routes require authentication
router.use(authMiddleware);

// Order management
router.post('/', requireRole([UserRole.CUSTOMER]), validateRequest(createOrderSchema), orderController.createOrder);
router.get('/', validateRequest(getOrdersQuerySchema, 'query'), orderController.getOrders);
router.get('/:orderId', orderController.getOrderById);
router.put('/:orderId/status', validateRequest(updateOrderStatusSchema), orderController.updateOrderStatus);

// Delivery routes
router.put('/:orderId/assign-delivery', requireRole([UserRole.ADMIN, UserRole.VENDOR]), validateRequest(assignDeliveryPersonSchema), orderController.assignDeliveryPerson);
router.get('/:orderId/tracking', orderController.getOrderTracking);

// Admin routes
router.get('/admin/all', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), validateRequest(getOrdersQuerySchema, 'query'), orderController.getAllOrders);
router.get('/admin/analytics', requireRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]), orderController.getOrderAnalytics);

export default router;