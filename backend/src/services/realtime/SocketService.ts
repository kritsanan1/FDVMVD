
import { Server as SocketIOServer } from 'socket.io';
import { Server } from 'http';
import { logger } from '../../utils/logger';

export class SocketService {
  private io: SocketIOServer;

  constructor(server: Server) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"]
      }
    });

    this.initializeSocketHandlers();
  }

  private initializeSocketHandlers(): void {
    this.io.on('connection', (socket) => {
      logger.info(`Client connected: ${socket.id}`);

      // Join user-specific room for order updates
      socket.on('join-user-room', (userId: string) => {
        socket.join(`user-${userId}`);
        logger.info(`User ${userId} joined their room`);
      });

      // Join vendor-specific room for order updates
      socket.on('join-vendor-room', (vendorId: string) => {
        socket.join(`vendor-${vendorId}`);
        logger.info(`Vendor ${vendorId} joined their room`);
      });

      // Join order-specific room for tracking
      socket.on('track-order', (orderId: string) => {
        socket.join(`order-${orderId}`);
        logger.info(`Tracking order ${orderId}`);
      });

      socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
      });
    });
  }

  // Send order status update to relevant parties
  sendOrderStatusUpdate(orderId: string, customerId: string, vendorId: string, status: string, orderData: any): void {
    // Notify customer
    this.io.to(`user-${customerId}`).emit('order-status-update', {
      orderId,
      status,
      order: orderData,
      timestamp: new Date()
    });

    // Notify vendor
    this.io.to(`vendor-${vendorId}`).emit('order-status-update', {
      orderId,
      status,
      order: orderData,
      timestamp: new Date()
    });

    // Notify anyone tracking this specific order
    this.io.to(`order-${orderId}`).emit('order-status-update', {
      orderId,
      status,
      order: orderData,
      timestamp: new Date()
    });
  }

  // Send delivery location updates
  sendDeliveryLocationUpdate(orderId: string, location: { latitude: number; longitude: number }): void {
    this.io.to(`order-${orderId}`).emit('delivery-location-update', {
      orderId,
      location,
      timestamp: new Date()
    });
  }

  // Send new order notification to vendors
  sendNewOrderNotification(vendorId: string, orderData: any): void {
    this.io.to(`vendor-${vendorId}`).emit('new-order', {
      order: orderData,
      timestamp: new Date()
    });
  }
}
