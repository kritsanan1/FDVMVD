import { Request, Response } from 'express';
import { OrderService } from '@/services/orders/OrderService';
import { ApiResponse } from '@/types';
import { logger } from '@/utils/logger';

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  createOrder = async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.user!.userId; // Non-null assertion
      const order = await this.orderService.createOrder(customerId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: order,
        message: 'Order created successfully'
      };
      
      res.status(201).json(response);
    } catch (error) {
      logger.error('Create order error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create order'
      };
      
      res.status(400).json(response);
    }
  };

  getOrders = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId; // Non-null assertion
      const userRole = req.user!.role; // Non-null assertion
      const { page = 1, limit = 10, status } = req.query;
      
      const orders = await this.orderService.getOrdersByUser(userId, userRole, {
        page: Number(page),
        limit: Number(limit),
        status: status as string
      });
      
      const response: ApiResponse = {
        success: true,
        data: orders.data,
        pagination: orders.pagination,
        message: 'Orders retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get orders error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get orders'
      };
      
      res.status(400).json(response);
    }
  };

  updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderId } = req.params;
      const { status } = req.body;
      const userId = req.user!.userId; // Non-null assertion
      
      const order = await this.orderService.updateOrderStatus(orderId, status, userId);
      
      const response: ApiResponse = {
        success: true,
        data: order,
        message: 'Order status updated successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Update order status error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update order status'
      };
      
      res.status(400).json(response);
    }
  };
}