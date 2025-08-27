
import { Router } from 'express';
import { PaymentController } from '../controllers/payments/PaymentController';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { UserRole } from '../types';
import Joi from 'joi';

const router = Router();
const paymentController = new PaymentController();

// Payment validation schemas
const processPaymentSchema = Joi.object({
  orderId: Joi.string().uuid().required(),
  paymentMethod: Joi.string().valid('credit_card', 'debit_card', 'paypal', 'digital_wallet', 'cash_on_delivery').required()
});

// All payment routes require authentication
router.use(authMiddleware);

// Payment processing
router.post('/process', requireRole([UserRole.CUSTOMER]), validateRequest(processPaymentSchema), paymentController.processPayment);
router.get('/history', paymentController.getPaymentHistory);

export default router;
