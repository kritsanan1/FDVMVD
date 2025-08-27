import { Request, Response } from 'express';
import { UserService } from '@/services/users/UserService';
import { ApiResponse } from '@/types';
import { logger } from '@/utils/logger';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId; // Non-null assertion
      const user = await this.userService.getUserById(userId);
      
      const response: ApiResponse = {
        success: true,
        data: user,
        message: 'Profile retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get profile error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get profile'
      };
      
      res.status(400).json(response);
    }
  };

  updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId; // Non-null assertion
      const updatedUser = await this.userService.updateUser(userId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: updatedUser,
        message: 'Profile updated successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Update profile error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update profile'
      };
      
      res.status(400).json(response);
    }
  };
}