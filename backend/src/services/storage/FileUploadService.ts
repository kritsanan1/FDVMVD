
import path from 'path';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';

export class FileUploadService {
  private uploadDir = 'uploads';

  constructor() {
    this.ensureUploadDir();
  }

  private async ensureUploadDir(): Promise<void> {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'profile-images'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'vendor-images'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'vendor-banners'), { recursive: true });
    }
  }

  async uploadImage(file: Express.Multer.File, folder: string): Promise<string> {
    const fileExtension = path.extname(file.originalname);
    const filename = `${uuidv4()}${fileExtension}`;
    const folderPath = path.join(this.uploadDir, folder);
    const filePath = path.join(folderPath, filename);

    // Ensure folder exists
    await fs.mkdir(folderPath, { recursive: true });

    // Write file
    await fs.writeFile(filePath, file.buffer);

    // Return URL path (adjust based on your static file serving setup)
    return `/uploads/${folder}/${filename}`;
  }

  async deleteImage(imagePath: string): Promise<void> {
    try {
      const fullPath = path.join(process.cwd(), imagePath);
      await fs.unlink(fullPath);
    } catch (error) {
      console.error('Error deleting image:', error);
      // Don't throw error as the image might not exist
    }
  }
}
