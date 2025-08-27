
import { Request, Response } from 'express';
import { PaymentService } from '../../services/payments/PaymentService';
import { OrderService } from '../../services/orders/OrderService';
import { ApiResponse } from '../../types';
import { logger } from '../../utils/logger';

export class PaymentController {
  private paymentService: PaymentService;
  private orderService: OrderService;

  constructor() {
    this.paymentService = new PaymentService();
    this.orderService = new OrderService();
  }

  processPayment = async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderId, paymentMethod } = req.body;
      const customerId = req.user!.userId;

      // Get order details first
      const order = await this.orderService.getOrderById(orderId, customerId, req.user!.role);
      
      if (!order) {
        const response: ApiResponse = {
          success: false,
          error: 'Order not found'
        };
        res.status(404).json(response);
        return;
      }

      // Process payment
      const payment = await this.paymentService.processPayment({
        orderId,
        amount: order.total_amount,
        paymentMethod,
        customerId
      });

      const response: ApiResponse = {
        success: true,
        data: payment,
        message: 'Payment processed successfully'
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Payment processing error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Payment processing failed'
      };
      
      res.status(400).json(response);
    }
  };

  getPaymentHistory = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const { page = 1, limit = 10 } = req.query;

      // TODO: Implement payment history retrieval
      const response: ApiResponse = {
        success: true,
        data: [],
        message: 'Payment history retrieved successfully',
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: 0,
          totalPages: 0
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get payment history error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get payment history'
      };
      
      res.status(400).json(response);
    }
  };
}
