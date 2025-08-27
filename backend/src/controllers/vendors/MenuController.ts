
import { Request, Response } from 'express';
import { ApiResponse } from '@/types';
import { logger } from '@/utils/logger';
import { MenuService } from '../../services/menus/MenuService';

export class MenuController {
  private menuService: MenuService;

  constructor() {
    this.menuService = new MenuService();
  }

  getMenuByVendorId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const menuItems = await this.menuService.getMenuByVendorId(vendorId);
      
      const response: ApiResponse = {
        success: true,
        data: menuItems,
        message: 'Menu items retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get menu error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get menu'
      };
      
      res.status(400).json(response);
    }
  };

  createMenuItem = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const userId = req.user!.userId;
      const menuItem = await this.menuService.createMenuItem(vendorId, userId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: menuItem,
        message: 'Menu item created successfully'
      };
      
      res.status(201).json(response);
    } catch (error) {
      logger.error('Create menu item error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create menu item'
      };
      
      res.status(400).json(response);
    }
  };

  updateMenuItem = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId, itemId } = req.params;
      const userId = req.user!.userId;
      const menuItem = await this.menuService.updateMenuItem(vendorId, itemId, userId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: menuItem,
        message: 'Menu item updated successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Update menu item error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update menu item'
      };
      
      res.status(400).json(response);
    }
  };

  deleteMenuItem = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId, itemId } = req.params;
      const userId = req.user!.userId;
      await this.menuService.deleteMenuItem(vendorId, itemId, userId);
      
      const response: ApiResponse = {
        success: true,
        message: 'Menu item deleted successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Delete menu item error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete menu item'
      };
      
      res.status(400).json(response);
    }
  };

  getMenuCategories = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const categories = await this.menuService.getMenuCategories(vendorId);
      
      const response: ApiResponse = {
        success: true,
        data: categories,
        message: 'Menu categories retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get menu categories error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get menu categories'
      };
      
      res.status(400).json(response);
    }
  };

  updateMenuItemAvailability = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId, itemId } = req.params;
      const { isAvailable } = req.body;
      const userId = req.user!.userId;
      
      const menuItem = await this.menuService.updateMenuItemAvailability(
        vendorId, 
        itemId, 
        userId, 
        isAvailable
      );
      
      const response: ApiResponse = {
        success: true,
        data: menuItem,
        message: 'Menu item availability updated successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Update menu item availability error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update menu item availability'
      };
      
      res.status(400).json(response);
    }
  };
}
