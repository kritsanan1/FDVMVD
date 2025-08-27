
import { query } from '../../config/database';
import { Vendor } from '../../types';

export class VendorRepository {
  async create(vendorData: {
    user_id: string;
    business_name: string;
    business_type: string;
    description?: string;
    address: any;
    phone: string;
    email: string;
    website?: string;
    operating_hours?: any;
    delivery_radius?: number;
    minimum_order_amount?: number;
    delivery_fee?: number;
    is_verified: boolean;
    is_active: boolean;
  }): Promise<Vendor> {
    const {
      user_id,
      business_name,
      business_type,
      description,
      address,
      phone,
      email,
      website,
      operating_hours,
      delivery_radius,
      minimum_order_amount,
      delivery_fee,
      is_verified,
      is_active
    } = vendorData;

    const result = await query(
      `INSERT INTO vendors (
        user_id, business_name, business_type, description, address, 
        phone, email, website, operating_hours, delivery_radius,
        minimum_order_amount, delivery_fee, is_verified, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        user_id, business_name, business_type, description, JSON.stringify(address),
        phone, email, website, JSON.stringify(operating_hours), delivery_radius,
        minimum_order_amount, delivery_fee, is_verified, is_active
      ]
    );

    return result.rows[0];
  }

  async findById(id: string): Promise<Vendor | null> {
    const result = await query('SELECT * FROM vendors WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async findByUserId(userId: string): Promise<Vendor | null> {
    const result = await query('SELECT * FROM vendors WHERE user_id = $1', [userId]);
    return result.rows[0] || null;
  }

  async findMany(options: {
    page: number;
    limit: number;
    search?: string;
    category?: string;
    isVerified?: boolean;
    isActive?: boolean;
  }): Promise<{ data: Vendor[]; total: number }> {
    const offset = (options.page - 1) * options.limit;
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (options.search) {
      whereClause += ` AND business_name ILIKE $${paramIndex}`;
      params.push(`%${options.search}%`);
      paramIndex++;
    }

    if (options.category) {
      whereClause += ` AND business_type = $${paramIndex}`;
      params.push(options.category);
      paramIndex++;
    }

    if (options.isVerified !== undefined) {
      whereClause += ` AND is_verified = $${paramIndex}`;
      params.push(options.isVerified);
      paramIndex++;
    }

    if (options.isActive !== undefined) {
      whereClause += ` AND is_active = $${paramIndex}`;
      params.push(options.isActive);
      paramIndex++;
    }

    const [dataResult, countResult] = await Promise.all([
      query(
        `SELECT * FROM vendors ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...params, options.limit, offset]
      ),
      query(`SELECT COUNT(*) FROM vendors ${whereClause}`, params)
    ]);

    return {
      data: dataResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  async update(id: string, updateData: Partial<Vendor>): Promise<Vendor> {
    const fields = Object.keys(updateData).filter(key => key !== 'id');
    const values = fields.map(field => {
      const value = updateData[field as keyof Vendor];
      // Handle JSON fields
      if (field === 'address' || field === 'operating_hours') {
        return typeof value === 'string' ? value : JSON.stringify(value);
      }
      return value;
    });
    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');

    const result = await query(
      `UPDATE vendors SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
      [id, ...values]
    );

    return result.rows[0];
  }

  async getAnalytics(vendorId: string): Promise<any> {
    // This would typically involve complex queries across multiple tables
    // For now, returning basic vendor stats
    const result = await query(
      `SELECT 
        total_orders,
        average_rating,
        total_reviews,
        (SELECT COUNT(*) FROM orders WHERE vendor_id = $1 AND status = 'completed' AND created_at >= CURRENT_DATE - INTERVAL '30 days') as orders_last_30_days,
        (SELECT AVG(total_amount) FROM orders WHERE vendor_id = $1 AND status = 'completed') as average_order_value
       FROM vendors WHERE id = $1`,
      [vendorId]
    );

    return result.rows[0] || {};
  }

  async updateRating(vendorId: string, newRating: number): Promise<void> {
    await query(
      `UPDATE vendors 
       SET average_rating = (
         SELECT AVG(rating) FROM reviews WHERE vendor_id = $1
       ),
       total_reviews = (
         SELECT COUNT(*) FROM reviews WHERE vendor_id = $1
       )
       WHERE id = $1`,
      [vendorId]
    );
  }
}
