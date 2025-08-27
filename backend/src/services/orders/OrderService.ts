
import { OrderRepository } from '../../repositories/orders/OrderRepository';
import { MenuRepository } from '../../repositories/menus/MenuRepository';
import { VendorRepository } from '../../repositories/vendors/VendorRepository';
import { Order, OrderStatus, UserRole } from '../../types';

export class OrderService {
  private orderRepository: OrderRepository;
  private menuRepository: MenuRepository;
  private vendorRepository: VendorRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
    this.menuRepository = new MenuRepository();
    this.vendorRepository = new VendorRepository();
  }

  async createOrder(customerId: string, orderData: {
    vendorId: string;
    items: Array<{
      menuItemId: string;
      quantity: number;
      specialInstructions?: string;
    }>;
    deliveryAddress: {
      street: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      latitude?: number;
      longitude?: number;
    };
    paymentMethod: string;
  }): Promise<any> {
    const { vendorId, items, deliveryAddress, paymentMethod } = orderData;

    // Validate vendor exists and is active
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor || !vendor.is_active) {
      throw new Error('Vendor not found or inactive');
    }

    // Validate and calculate order totals
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const menuItem = await this.menuRepository.findById(item.menuItemId);
      if (!menuItem) {
        throw new Error(`Menu item ${item.menuItemId} not found`);
      }
      if (!menuItem.is_available) {
        throw new Error(`Menu item ${menuItem.name} is not available`);
      }
      if (menuItem.vendor_id !== vendorId) {
        throw new Error(`Menu item ${menuItem.name} does not belong to this vendor`);
      }

      const itemTotal = menuItem.price * item.quantity;
      subtotal += itemTotal;

      validatedItems.push({
        ...item,
        menuItem,
        unitPrice: menuItem.price,
        totalPrice: itemTotal
      });
    }

    // Check minimum order amount
    if (subtotal < vendor.minimum_order_amount) {
      throw new Error(`Minimum order amount is $${vendor.minimum_order_amount}`);
    }

    // Calculate fees and taxes
    const deliveryFee = vendor.delivery_fee;
    const taxRate = 0.08; // 8% tax rate - should be configurable
    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + deliveryFee + taxAmount;

    // Calculate estimated delivery time (30-60 minutes from now)
    const estimatedDeliveryTime = new Date();
    estimatedDeliveryTime.setMinutes(estimatedDeliveryTime.getMinutes() + 45);

    // Create order
    const order = await this.orderRepository.create({
      customer_id: customerId,
      vendor_id: vendorId,
      total_amount: totalAmount,
      delivery_fee: deliveryFee,
      tax_amount: taxAmount,
      delivery_address: deliveryAddress,
      estimated_delivery_time: estimatedDeliveryTime
    });

    // Create order items
    for (const item of validatedItems) {
      await this.orderRepository.createOrderItem({
        order_id: order.id,
        menu_item_id: item.menuItemId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        total_price: item.totalPrice,
        special_instructions: item.specialInstructions
      });
    }

    // Get complete order with items
    return await this.orderRepository.getOrderWithItems(order.id);
  }

  async getOrdersByUser(userId: string, userRole: UserRole, options: {
    page: number;
    limit: number;
    status?: string;
  }): Promise<{ data: Order[]; pagination: any }> {
    let result;

    if (userRole === UserRole.CUSTOMER) {
      result = await this.orderRepository.findByCustomerId(userId, options);
    } else if (userRole === UserRole.VENDOR) {
      // For vendors, we need to get their vendor ID first
      const vendor = await this.vendorRepository.findByUserId(userId);
      if (!vendor) {
        throw new Error('Vendor profile not found');
      }
      result = await this.orderRepository.findByVendorId(vendor.id, options);
    } else {
      throw new Error('Invalid user role for this operation');
    }

    return {
      data: result.data,
      pagination: {
        page: options.page,
        limit: options.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / options.limit)
      }
    };
  }

  async getOrderById(orderId: string, userId: string, userRole: UserRole): Promise<any> {
    const order = await this.orderRepository.getOrderWithItems(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Check permissions
    if (userRole === UserRole.CUSTOMER && order.customer_id !== userId) {
      throw new Error('Access denied');
    }

    if (userRole === UserRole.VENDOR) {
      const vendor = await this.vendorRepository.findByUserId(userId);
      if (!vendor || order.vendor_id !== vendor.id) {
        throw new Error('Access denied');
      }
    }

    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, userId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Validate status transition
    this.validateStatusTransition(order.status, status);

    const updatedOrder = await this.orderRepository.updateStatus(orderId, status);

    // TODO: Send notifications to relevant parties
    // await this.notificationService.sendOrderStatusUpdate(updatedOrder);

    return updatedOrder;
  }

  private validateStatusTransition(currentStatus: OrderStatus, newStatus: OrderStatus): void {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
      [OrderStatus.PREPARING]: [OrderStatus.READY_FOR_PICKUP, OrderStatus.CANCELLED],
      [OrderStatus.READY_FOR_PICKUP]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED],
      [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
      [OrderStatus.DELIVERED]: [OrderStatus.REFUNDED],
      [OrderStatus.CANCELLED]: [],
      [OrderStatus.REFUNDED]: []
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new Error(`Cannot transition from ${currentStatus} to ${newStatus}`);
    }
  }

  async assignDeliveryPerson(orderId: string, deliveryPersonId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== OrderStatus.READY_FOR_PICKUP) {
      throw new Error('Order must be ready for pickup to assign delivery person');
    }

    const updatedOrder = await this.orderRepository.assignDeliveryPerson(orderId, deliveryPersonId);
    
    // Update status to out for delivery
    return await this.orderRepository.updateStatus(orderId, OrderStatus.OUT_FOR_DELIVERY);
  }
}
