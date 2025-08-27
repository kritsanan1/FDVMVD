import { Request, Response } from 'express';
import { VendorService } from '@/services/vendors/VendorService';
import { ApiResponse } from '@/types';
import { logger } from '@/utils/logger';

export class VendorController {
  private vendorService: VendorService;

  constructor() {
    this.vendorService = new VendorService();
  }

  createVendor = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId; // Non-null assertion
      const vendor = await this.vendorService.createVendor(userId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: vendor,
        message: 'Vendor created successfully'
      };
      
      res.status(201).json(response);
    } catch (error) {
      logger.error('Create vendor error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create vendor'
      };
      
      res.status(400).json(response);
    }
  };

  getVendors = async (req: Request, res: Response): Promise<void> => {
    try {
      const { page = 1, limit = 10, search, category } = req.query;
      const vendors = await this.vendorService.getVendors({
        page: Number(page),
        limit: Number(limit),
        search: search as string,
        category: category as string
      });
      
      const response: ApiResponse = {
        success: true,
        data: vendors.data,
        pagination: vendors.pagination,
        message: 'Vendors retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get vendors error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get vendors'
      };
      
      res.status(400).json(response);
    }
  };
}