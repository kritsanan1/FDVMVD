import { query } from '../../config/database';
import { User, UserRole, UserStatus } from '../../types';

export class UserRepository {
  async create(userData: {
    email: string;
    password_hash: string;
    role: UserRole;
    first_name?: string;
    last_name?: string;
    phone?: string;
    email_verification_token?: string;
  }): Promise<User> {
    const {
      email,
      password_hash,
      role,
      first_name,
      last_name,
      phone,
      email_verification_token
    } = userData;

    const result = await query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name, phone, email_verification_token)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [email, password_hash, role, first_name, last_name, phone, email_verification_token]
    );

    return result.rows[0];
  }

  async findById(id: string): Promise<User | null> {
    const result = await query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  }

  async findByEmailVerificationToken(token: string): Promise<User | null> {
    const result = await query('SELECT * FROM users WHERE email_verification_token = $1', [token]);
    return result.rows[0] || null;
  }

  async findByPasswordResetToken(token: string): Promise<User | null> {
    const result = await query('SELECT * FROM users WHERE password_reset_token = $1', [token]);
    return result.rows[0] || null;
  }

  async update(id: string, userData: Partial<User>): Promise<User> {
    const fields = Object.keys(userData).filter(key => key !== 'id');
    const values = fields.map(field => userData[field as keyof User]);
    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');

    const result = await query(
      `UPDATE users SET ${setClause} WHERE id = $1 RETURNING *`,
      [id, ...values]
    );

    return result.rows[0];
  }

  async updateLastLogin(id: string): Promise<void> {
    await query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [id]);
  }

  async updatePasswordResetToken(id: string, token: string, expires: Date): Promise<void> {
    await query(
      'UPDATE users SET password_reset_token = $1, password_reset_expires = $2 WHERE id = $3',
      [token, expires, id]
    );
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, id]);
  }

  async clearPasswordResetToken(id: string): Promise<void> {
    await query(
      'UPDATE users SET password_reset_token = NULL, password_reset_expires = NULL WHERE id = $1',
      [id]
    );
  }

  async verifyEmail(id: string): Promise<void> {
    await query(
      'UPDATE users SET email_verified = TRUE, email_verification_token = NULL, status = $1 WHERE id = $2',
      [UserStatus.ACTIVE, id]
    );
  }

  async findByRole(role: UserRole, options: { page: number; limit: number }): Promise<{ data: User[]; total: number }> {
    const offset = (options.page - 1) * options.limit;
    
    const [dataResult, countResult] = await Promise.all([
      query(
        'SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
        [role, options.limit, offset]
      ),
      query('SELECT COUNT(*) FROM users WHERE role = $1', [role])
    ]);

    return {
      data: dataResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }
}