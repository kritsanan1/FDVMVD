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
import { Request, Response } from 'express';
import { UserService } from '../../services/users/UserService';
import { ApiResponse } from '../../types';
import { logger } from '../../utils/logger';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const user = await this.userService.getProfile(userId);
      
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
      const userId = req.user?.userId;
      const user = await this.userService.updateProfile(userId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: user,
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

  uploadProfileImage = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const file = req.file;
      
      if (!file) {
        const response: ApiResponse = {
          success: false,
          error: 'No image file provided'
        };
        res.status(400).json(response);
        return;
      }

      const imageUrl = await this.userService.uploadProfileImage(userId, file);
      
      const response: ApiResponse = {
        success: true,
        data: { imageUrl },
        message: 'Profile image uploaded successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Upload profile image error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload image'
      };
      
      res.status(400).json(response);
    }
  };

  updatePreferences = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const preferences = await this.userService.updatePreferences(userId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: preferences,
        message: 'Preferences updated successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Update preferences error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update preferences'
      };
      
      res.status(400).json(response);
    }
  };

  deleteAccount = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      await this.userService.deleteAccount(userId);
      
      const response: ApiResponse = {
        success: true,
        message: 'Account deleted successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Delete account error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete account'
      };
      
      res.status(400).json(response);
    }
  };
}
