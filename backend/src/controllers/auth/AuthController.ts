import { Request, Response } from 'express';
import { AuthService } from '../../services/auth/AuthService';
import { ApiResponse } from '../../types';
import { logger } from '../../utils/logger';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.authService.register(req.body);
      
      const response: ApiResponse = {
        success: true,
        data: result,
        message: 'User registered successfully'
      };
      
      res.status(201).json(response);
    } catch (error) {
      logger.error('Registration error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Registration failed'
      };
      
      res.status(400).json(response);
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.authService.login(req.body);
      
      const response: ApiResponse = {
        success: true,
        data: result,
        message: 'Login successful'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Login error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed'
      };
      
      res.status(401).json(response);
    }
  };

  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;
      const result = await this.authService.refreshToken(refreshToken);
      
      const response: ApiResponse = {
        success: true,
        data: result,
        message: 'Token refreshed successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Token refresh error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Token refresh failed'
      };
      
      res.status(401).json(response);
    }
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;
      await this.authService.logout(refreshToken);
      
      const response: ApiResponse = {
        success: true,
        message: 'Logout successful'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Logout error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Logout failed'
      };
      
      res.status(400).json(response);
    }
  };

  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.body;
      await this.authService.forgotPassword(email);
      
      const response: ApiResponse = {
        success: true,
        message: 'Password reset email sent'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Forgot password error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send reset email'
      };
      
      res.status(400).json(response);
    }
  };

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const { token, newPassword } = req.body;
      await this.authService.resetPassword(token, newPassword);
      
      const response: ApiResponse = {
        success: true,
        message: 'Password reset successful'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Reset password error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Password reset failed'
      };
      
      res.status(400).json(response);
    }
  };

  verifyEmail = async (req: Request, res: Response): Promise<void> => {
    try {
      const { token } = req.body;
      await this.authService.verifyEmail(token);
      
      const response: ApiResponse = {
        success: true,
        message: 'Email verified successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Email verification error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Email verification failed'
      };
      
      res.status(400).json(response);
    }
  };
}