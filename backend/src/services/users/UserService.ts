
import { UserRepository } from '../../repositories/users/UserRepository';
import { FileUploadService } from '../storage/FileUploadService';
import { User } from '../../types';

export class UserService {
  private userRepository: UserRepository;
  private fileUploadService: FileUploadService;

  constructor() {
    this.userRepository = new UserRepository();
    this.fileUploadService = new FileUploadService();
  }

  async getProfile(userId: string): Promise<Omit<User, 'password_hash'>> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const { password_hash, ...userProfile } = user;
    return userProfile;
  }

  async updateProfile(userId: string, updateData: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    address?: any;
  }): Promise<Omit<User, 'password_hash'>> {
    const user = await this.userRepository.update(userId, updateData);
    const { password_hash, ...userProfile } = user;
    return userProfile;
  }

  async uploadProfileImage(userId: string, file: Express.Multer.File): Promise<string> {
    const imageUrl = await this.fileUploadService.uploadImage(file, 'profile-images');
    await this.userRepository.updateProfileImage(userId, imageUrl);
    return imageUrl;
  }

  async updatePreferences(userId: string, preferences: {
    email_notifications?: boolean;
    push_notifications?: boolean;
    sms_notifications?: boolean;
    language?: string;
    timezone?: string;
    dietary_restrictions?: string[];
  }): Promise<any> {
    return await this.userRepository.updatePreferences(userId, preferences);
  }

  async deleteAccount(userId: string): Promise<void> {
    // Soft delete - mark account as inactive
    await this.userRepository.update(userId, { status: 'inactive' });
  }
}
