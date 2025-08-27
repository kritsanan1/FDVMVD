
import { MenuRepository } from '../../repositories/menus/MenuRepository';
import { VendorRepository } from '../../repositories/vendors/VendorRepository';
import { FileUploadService } from '../storage/FileUploadService';
import { MenuItem } from '../../types';

export class MenuService {
  private menuRepository: MenuRepository;
  private vendorRepository: VendorRepository;
  private fileUploadService: FileUploadService;

  constructor() {
    this.menuRepository = new MenuRepository();
    this.vendorRepository = new VendorRepository();
    this.fileUploadService = new FileUploadService();
  }

  async createMenuItem(
    vendorId: string, 
    userId: string, 
    menuItemData: Omit<MenuItem, 'id' | 'vendor_id' | 'created_at' | 'updated_at'>
  ): Promise<MenuItem> {
    // Verify vendor ownership
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to manage this vendor\'s menu');
    }

    return await this.menuRepository.create({
      vendor_id: vendorId,
      ...menuItemData
    });
  }

  async getMenuByVendorId(vendorId: string): Promise<MenuItem[]> {
    // Verify vendor exists
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    return await this.menuRepository.findByVendorId(vendorId);
  }

  async updateMenuItem(
    vendorId: string,
    itemId: string,
    userId: string,
    updateData: Partial<MenuItem>
  ): Promise<MenuItem> {
    // Verify vendor ownership
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to manage this vendor\'s menu');
    }

    // Verify menu item belongs to vendor
    const menuItem = await this.menuRepository.findById(itemId);
    if (!menuItem || menuItem.vendor_id !== vendorId) {
      throw new Error('Menu item not found or does not belong to this vendor');
    }

    return await this.menuRepository.update(itemId, updateData);
  }

  async deleteMenuItem(vendorId: string, itemId: string, userId: string): Promise<boolean> {
    // Verify vendor ownership
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to manage this vendor\'s menu');
    }

    // Verify menu item belongs to vendor
    const menuItem = await this.menuRepository.findById(itemId);
    if (!menuItem || menuItem.vendor_id !== vendorId) {
      throw new Error('Menu item not found or does not belong to this vendor');
    }

    return await this.menuRepository.delete(itemId);
  }

  async getMenuCategories(vendorId: string): Promise<string[]> {
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    return await this.menuRepository.getCategories(vendorId);
  }

  async updateMenuItemAvailability(
    vendorId: string,
    itemId: string,
    userId: string,
    isAvailable: boolean
  ): Promise<MenuItem> {
    // Verify vendor ownership
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to manage this vendor\'s menu');
    }

    // Verify menu item belongs to vendor
    const menuItem = await this.menuRepository.findById(itemId);
    if (!menuItem || menuItem.vendor_id !== vendorId) {
      throw new Error('Menu item not found or does not belong to this vendor');
    }

    return await this.menuRepository.updateAvailability(itemId, isAvailable);
  }

  async uploadMenuItemImage(
    vendorId: string,
    itemId: string,
    userId: string,
    file: Express.Multer.File
  ): Promise<string> {
    // Verify vendor ownership
    const vendor = await this.vendorRepository.findById(vendorId);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    if (vendor.user_id !== userId) {
      throw new Error('Unauthorized to manage this vendor\'s menu');
    }

    // Verify menu item belongs to vendor
    const menuItem = await this.menuRepository.findById(itemId);
    if (!menuItem || menuItem.vendor_id !== vendorId) {
      throw new Error('Menu item not found or does not belong to this vendor');
    }

    const imageUrl = await this.fileUploadService.uploadImage(file, 'menu-items');
    await this.menuRepository.update(itemId, { image_url: imageUrl });
    
    return imageUrl;
  }
}
