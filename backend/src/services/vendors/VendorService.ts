
import { VendorRepository } from '../../repositories/vendors/VendorRepository';
import { FileUploadService } from '../storage/FileUploadService';
import { Vendor, VendorStatus } from '../../types';

export class VendorService {
  private vendorRepository: VendorRepository;
  private fileUploadService: FileUploadService;

  constructor() {
    this.vendorRepository = new VendorRepository();
    this.fileUploadService = new FileUploadService();
  }

  async createVendor(userId: string, vendorData: {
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
  }): Promise<Vendor> {
    // Check if user already has a vendor profile
    const existingVendor = await this.vendorRepository.findByUserId(userId);
    if (existingVendor) {
      throw new Error('User already has a vendor profile');
    }

    return await this.vendorRepository.create({
      user_id: userId,
      ...vendorData,
      is_verified: false,
      is_active: false // Requires admin approval
    });
  }

  async getVendors(options: {
    page: number;
    limit: number;
    search?: string;
    category?: string;
    isVerified?: boolean;
    isActive?: boolean;
  }): Promise<{ data: Vendor[]; pagination: any }> {
    const result = await this.vendorRepository.findMany(options);
    
    return {
      data: result.data,
      pagination: {
        page: options.page,
        limit: options.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / options.limit)
      }
    };
  }

  async getVendorById(vendorId: string): Promise<Vendor> {
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    return vendor;
  }

  async getVendorByUserId(userId: string): Promise<Vendor | null> {
    return await this.vendorRepository.findByUserId(userId);
  }

  async updateVendor(vendorId: string, userId: string, updateData: Partial<Vendor>): Promise<Vendor> {
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to update this vendor');
    }

    return await this.vendorRepository.update(vendorId, updateData);
  }

  async verifyVendor(vendorId: string): Promise<Vendor> {
    return await this.vendorRepository.update(vendorId, {
      is_verified: true,
      is_active: true
    });
  }

  async updateVendorStatus(vendorId: string, status: boolean): Promise<Vendor> {
    return await this.vendorRepository.update(vendorId, {
      is_active: status
    });
  }

  async uploadVendorImage(vendorId: string, userId: string, file: Express.Multer.File, type: 'image' | 'banner'): Promise<string> {
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to update this vendor');
    }

    const imageUrl = await this.fileUploadService.uploadImage(file, `vendor-${type}s`);
    
    const updateField = type === 'image' ? 'image_url' : 'banner_url';
    await this.vendorRepository.update(vendorId, { [updateField]: imageUrl });
    
    return imageUrl;
  }

  async getVendorAnalytics(vendorId: string, userId: string): Promise<any> {
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to access this vendor analytics');
    }

    return await this.vendorRepository.getAnalytics(vendorId);
  }
}
