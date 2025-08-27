import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { UserRepository } from '../../repositories/users/UserRepository';
import { EmailService } from '../notifications/EmailService';
import { RedisService } from '../cache/RedisService';
import { User, UserRole, JWTPayload } from '../../types';
import { logger } from '../../utils/logger';

export class AuthService {
  private userRepository: UserRepository;
  private emailService: EmailService;
  private redisService: RedisService;

  constructor() {
    this.userRepository = new UserRepository();
    this.emailService = new EmailService();
    this.redisService = new RedisService();
  }

  async register(userData: {
    email: string;
    password: string;
    role: UserRole;
    firstName?: string;
    lastName?: string;
    phone?: string;
  }): Promise<{ user: Omit<User, 'password_hash'>; tokens: { accessToken: string; refreshToken: string } }> {
    const { email, password, role, firstName, lastName, phone } = userData;

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate email verification token
    const emailVerificationToken = uuidv4();

    // Create user
    const user = await this.userRepository.create({
      email,
      password_hash: passwordHash,
      role,
      first_name: firstName,
      last_name: lastName,
      phone,
      email_verification_token: emailVerificationToken,
    });

    // Send verification email
    await this.emailService.sendVerificationEmail(email, emailVerificationToken);

    // Generate tokens
    const tokens = this.generateTokens(user);

    // Store refresh token in Redis
    await this.redisService.set(`refresh_token:${user.id}`, tokens.refreshToken, 7 * 24 * 60 * 60); // 7 days

    const { password_hash, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      tokens
    };
  }

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<{ user: Omit<User, 'password_hash'>; tokens: { accessToken: string; refreshToken: string } }> {
    const { email, password } = credentials;

    // Find user by email
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (user.status !== 'active') {
      throw new Error('Account is not active. Please verify your email or contact support.');
    }

    // Update last login
    await this.userRepository.updateLastLogin(user.id);

    // Generate tokens
    const tokens = this.generateTokens(user);

    // Store refresh token in Redis
    await this.redisService.set(`refresh_token:${user.id}`, tokens.refreshToken, 7 * 24 * 60 * 60); // 7 days

    const { password_hash, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      tokens
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET!) as { userId: string };
      
      // Check if refresh token exists in Redis
      const storedToken = await this.redisService.get(`refresh_token:${decoded.userId}`);
      if (!storedToken || storedToken !== refreshToken) {
        throw new Error('Invalid refresh token');
      }

      // Get user
      const user = await this.userRepository.findById(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Generate new tokens
      const tokens = this.generateTokens(user);

      // Update refresh token in Redis
      await this.redisService.set(`refresh_token:${user.id}`, tokens.refreshToken, 7 * 24 * 60 * 60); // 7 days

      return tokens;
    } catch (error) {
      logger.error('Refresh token error:', error);
      throw new Error('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET!) as { userId: string };
      
      // Remove refresh token from Redis
      await this.redisService.delete(`refresh_token:${decoded.userId}`);
    } catch (error) {
      logger.error('Logout error:', error);
      // Don't throw error for logout
    }
  }

  private generateTokens(user: User): { accessToken: string; refreshToken: string } {
    const payload: JWTPayload = {
      userId: user.id,
      role: user.role,
      permissions: this.getPermissions(user.role),
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (15 * 60) // 15 minutes
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET!);
    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.REFRESH_SECRET!,
      { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
  }

  private getPermissions(role: UserRole): string[] {
    const permissions: Record<UserRole, string[]> = {
      [UserRole.CUSTOMER]: ['orders:create', 'orders:read', 'profile:read', 'profile:update'],
      [UserRole.VENDOR]: ['menu:*', 'orders:read', 'orders:update', 'analytics:read', 'profile:*'],
      [UserRole.DELIVERY_PERSON]: ['orders:read', 'orders:update', 'profile:*'],
      [UserRole.ADMIN]: ['*'],
      [UserRole.SUPER_ADMIN]: ['*']
    };

    return permissions[role] || [];
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      // Don't reveal if email exists
      return;
    }

    const resetToken = uuidv4();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.userRepository.updatePasswordResetToken(user.id, resetToken, resetExpires);
    await this.emailService.sendPasswordResetEmail(email, resetToken);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findByPasswordResetToken(token);
    if (!user || !user.password_reset_expires || user.password_reset_expires < new Date()) {
      throw new Error('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.userRepository.updatePassword(user.id, passwordHash);
    await this.userRepository.clearPasswordResetToken(user.id);
  }

  async verifyEmail(token: string): Promise<void> {
    const user = await this.userRepository.findByEmailVerificationToken(token);
    if (!user) {
      throw new Error('Invalid verification token');
    }

    await this.userRepository.verifyEmail(user.id);
  }
}