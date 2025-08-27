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
      const { page = 1, limit = 10, search, category, isVerified, isActive } = req.query;
      const vendors = await this.vendorService.getVendors({
        page: Number(page),
        limit: Number(limit),
        search: search as string,
        category: category as string,
        isVerified: isVerified === 'true' ? true : isVerified === 'false' ? false : undefined,
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined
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

  getVendorById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const vendor = await this.vendorService.getVendorById(vendorId);
      
      const response: ApiResponse = {
        success: true,
        data: vendor,
        message: 'Vendor retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get vendor by ID error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get vendor'
      };
      
      res.status(404).json(response);
    }
  };

  updateVendor = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const userId = req.user!.userId;
      const vendor = await this.vendorService.updateVendor(vendorId, userId, req.body);
      
      const response: ApiResponse = {
        success: true,
        data: vendor,
        message: 'Vendor updated successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Update vendor error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update vendor'
      };
      
      res.status(400).json(response);
    }
  };

  verifyVendor = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const vendor = await this.vendorService.verifyVendor(vendorId);
      
      const response: ApiResponse = {
        success: true,
        data: vendor,
        message: 'Vendor verified successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Verify vendor error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify vendor'
      };
      
      res.status(400).json(response);
    }
  };

  updateVendorStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const { isActive } = req.body;
      const vendor = await this.vendorService.updateVendorStatus(vendorId, isActive);
      
      const response: ApiResponse = {
        success: true,
        data: vendor,
        message: 'Vendor status updated successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Update vendor status error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update vendor status'
      };
      
      res.status(400).json(response);
    }
  };

  getMyVendor = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const vendor = await this.vendorService.getVendorByUserId(userId);
      
      if (!vendor) {
        const response: ApiResponse = {
          success: false,
          error: 'No vendor profile found for this user'
        };
        res.status(404).json(response);
        return;
      }
      
      const response: ApiResponse = {
        success: true,
        data: vendor,
        message: 'Vendor profile retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get my vendor error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get vendor profile'
      };
      
      res.status(400).json(response);
    }
  };

  getVendorAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vendorId } = req.params;
      const userId = req.user!.userId;
      const analytics = await this.vendorService.getVendorAnalytics(vendorId, userId);
      
      const response: ApiResponse = {
        success: true,
        data: analytics,
        message: 'Vendor analytics retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      logger.error('Get vendor analytics error:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get vendor analytics'
      };
      
      res.status(400).json(response);
    }
  };
}