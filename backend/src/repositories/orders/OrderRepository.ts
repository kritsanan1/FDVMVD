
import { query } from '../../config/database';
import { Order, OrderItem, OrderStatus } from '../../types';

export class OrderRepository {
  async create(orderData: {
    customer_id: string;
    vendor_id: string;
    total_amount: number;
    delivery_fee: number;
    tax_amount: number;
    delivery_address: any;
    estimated_delivery_time?: Date;
  }): Promise<Order> {
    const {
      customer_id,
      vendor_id,
      total_amount,
      delivery_fee,
      tax_amount,
      delivery_address,
      estimated_delivery_time
    } = orderData;

    const result = await query(
      `INSERT INTO orders (customer_id, vendor_id, total_amount, delivery_fee, tax_amount, delivery_address, estimated_delivery_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [customer_id, vendor_id, total_amount, delivery_fee, tax_amount, JSON.stringify(delivery_address), estimated_delivery_time]
    );

    return result.rows[0];
  }

  async findById(orderId: string): Promise<Order | null> {
    const result = await query(
      'SELECT * FROM orders WHERE id = $1',
      [orderId]
    );
    return result.rows[0] || null;
  }

  async findByCustomerId(customerId: string, options: {
    page: number;
    limit: number;
    status?: string;
  }): Promise<{ data: Order[]; total: number }> {
    const offset = (options.page - 1) * options.limit;
    let whereClause = 'WHERE customer_id = $1';
    let params: any[] = [customerId];

    if (options.status) {
      whereClause += ' AND status = $2';
      params.push(options.status);
    }

    const [dataResult, countResult] = await Promise.all([
      query(
        `SELECT * FROM orders ${whereClause} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, options.limit, offset]
      ),
      query(
        `SELECT COUNT(*) FROM orders ${whereClause}`,
        params
      )
    ]);

    return {
      data: dataResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  async findByVendorId(vendorId: string, options: {
    page: number;
    limit: number;
    status?: string;
  }): Promise<{ data: Order[]; total: number }> {
    const offset = (options.page - 1) * options.limit;
    let whereClause = 'WHERE vendor_id = $1';
    let params: any[] = [vendorId];

    if (options.status) {
      whereClause += ' AND status = $2';
      params.push(options.status);
    }

    const [dataResult, countResult] = await Promise.all([
      query(
        `SELECT * FROM orders ${whereClause} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, options.limit, offset]
      ),
      query(
        `SELECT COUNT(*) FROM orders ${whereClause}`,
        params
      )
    ]);

    return {
      data: dataResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  async updateStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const result = await query(
      'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, orderId]
    );
    return result.rows[0];
  }

  async assignDeliveryPerson(orderId: string, deliveryPersonId: string): Promise<Order> {
    const result = await query(
      'UPDATE orders SET delivery_person_id = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [deliveryPersonId, orderId]
    );
    return result.rows[0];
  }

  async createOrderItem(orderItemData: {
    order_id: string;
    menu_item_id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    special_instructions?: string;
  }): Promise<OrderItem> {
    const {
      order_id,
      menu_item_id,
      quantity,
      unit_price,
      total_price,
      special_instructions
    } = orderItemData;

    const result = await query(
      `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price, special_instructions)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [order_id, menu_item_id, quantity, unit_price, total_price, special_instructions]
    );

    return result.rows[0];
  }

  async findOrderItemsByOrderId(orderId: string): Promise<OrderItem[]> {
    const result = await query(
      `SELECT oi.*, mi.name as menu_item_name, mi.image_url as menu_item_image
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id = $1`,
      [orderId]
    );
    return result.rows;
  }

  async getOrderWithItems(orderId: string): Promise<any> {
    const [orderResult, itemsResult] = await Promise.all([
      this.findById(orderId),
      this.findOrderItemsByOrderId(orderId)
    ]);

    if (!orderResult) return null;

    return {
      ...orderResult,
      items: itemsResult
    };
  }
}
