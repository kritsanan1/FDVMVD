
import { query } from '../../config/database';
import { MenuItem } from '../../types';

export class MenuRepository {
  async create(menuItemData: Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>): Promise<MenuItem> {
    const result = await query(
      `INSERT INTO menu_items (
        vendor_id, name, description, price, category, 
        is_available, preparation_time, nutritional_info, image_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
      RETURNING *`,
      [
        menuItemData.vendor_id,
        menuItemData.name,
        menuItemData.description,
        menuItemData.price,
        menuItemData.category,
        menuItemData.is_available ?? true,
        menuItemData.preparation_time,
        JSON.stringify(menuItemData.nutritional_info),
        menuItemData.image_url
      ]
    );
    return result.rows[0];
  }

  async findByVendorId(vendorId: string): Promise<MenuItem[]> {
    const result = await query(
      `SELECT * FROM menu_items 
       WHERE vendor_id = $1 
       ORDER BY category, name`,
      [vendorId]
    );
    return result.rows;
  }

  async findById(itemId: string): Promise<MenuItem | null> {
    const result = await query(
      'SELECT * FROM menu_items WHERE id = $1',
      [itemId]
    );
    return result.rows[0] || null;
  }

  async update(itemId: string, updateData: Partial<MenuItem>): Promise<MenuItem> {
    const setClauses = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at') {
        setClauses.push(`${key} = $${paramCount}`);
        values.push(key === 'nutritional_info' ? JSON.stringify(value) : value);
        paramCount++;
      }
    });

    if (setClauses.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(itemId);
    const result = await query(
      `UPDATE menu_items 
       SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  async delete(itemId: string): Promise<boolean> {
    const result = await query(
      'DELETE FROM menu_items WHERE id = $1',
      [itemId]
    );
    return result.rowCount > 0;
  }

  async findByCategory(vendorId: string, category: string): Promise<MenuItem[]> {
    const result = await query(
      `SELECT * FROM menu_items 
       WHERE vendor_id = $1 AND category = $2 
       ORDER BY name`,
      [vendorId, category]
    );
    return result.rows;
  }

  async updateAvailability(itemId: string, isAvailable: boolean): Promise<MenuItem> {
    const result = await query(
      `UPDATE menu_items 
       SET is_available = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 
       RETURNING *`,
      [isAvailable, itemId]
    );
    return result.rows[0];
  }

  async getCategories(vendorId: string): Promise<string[]> {
    const result = await query(
      `SELECT DISTINCT category 
       FROM menu_items 
       WHERE vendor_id = $1 AND category IS NOT NULL 
       ORDER BY category`,
      [vendorId]
    );
    return result.rows.map(row => row.category);
  }
}
