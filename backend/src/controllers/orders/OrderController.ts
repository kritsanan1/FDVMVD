import { Request, Response } from 'express';
import { OrderService } from '../../services/orders/OrderService';
import { ApiResponse } from '../../types';
import { logger } from '../../utils/logger';

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  createOrder = async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.user!.userId;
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
      const userId = req.user!.userId;
      const userRole = req.user!.role;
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

  getOrderById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderId } = req.params;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      
      const order = await this.orderService.getOrderById(orderId, userId, userRole);
      
      const response: ApiResponse = {
        success: true,
        data: order,
        message: 'Order retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get order by ID error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get order'
      };
      
      res.status(400).json(response);
    }
  };

  updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderId } = req.params;
      const { status } = req.body;
      const userId = req.user!.userId;
      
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

  assignDeliveryPerson = async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderId } = req.params;
      const { deliveryPersonId } = req.body;
      
      const order = await this.orderService.assignDeliveryPerson(orderId, deliveryPersonId);
      
      const response: ApiResponse = {
        success: true,
        data: order,
        message: 'Delivery person assigned successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Assign delivery person error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to assign delivery person'
      };
      
      res.status(400).json(response);
    }
  };

  getOrderTracking = async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderId } = req.params;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      
      const order = await this.orderService.getOrderById(orderId, userId, userRole);
      
      // Extract tracking info
      const trackingInfo = {
        orderId: order.id,
        status: order.status,
        estimatedDeliveryTime: order.estimated_delivery_time,
        actualDeliveryTime: order.actual_delivery_time,
        deliveryPersonId: order.delivery_person_id,
        vendor: {
          businessName: order.vendor?.business_name,
          phone: order.vendor?.phone
        }
      };
      
      const response: ApiResponse = {
        success: true,
        data: trackingInfo,
        message: 'Order tracking retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get order tracking error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get order tracking'
      };
      
      res.status(400).json(response);
    }
  };

  getAllOrders = async (req: Request, res: Response): Promise<void> => {
    try {
      const { page = 1, limit = 10, status, vendorId, customerId } = req.query;
      
      // TODO: Implement admin-level order retrieval
      const response: ApiResponse = {
        success: false,
        error: 'Admin order retrieval not implemented yet'
      };
      
      res.status(501).json(response);
    } catch (error) {
      logger.error('Get all orders error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get all orders'
      };
      
      res.status(400).json(response);
    }
  };

  getOrderAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
      // TODO: Implement order analytics
      const response: ApiResponse = {
        success: false,
        error: 'Order analytics not implemented yet'
      };
      
      res.status(501).json(response);
    } catch (error) {
      logger.error('Get order analytics error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get order analytics'
      };
      
      res.status(400).json(response);
    }
  };
}