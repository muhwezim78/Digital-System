import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  private readonly uploadDir = './uploads';

  constructor(private configService: ConfigService) {
    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  /**
   * Get the public URL for an uploaded file
   */
  getFileUrl(filename: string): string {
    const baseUrl = this.configService.get('BASE_URL') || 'http://localhost:3000';
    return `${baseUrl}/uploads/${filename}`;
  }

  /**
   * Validate file type
   */
  isValidImageFile(mimetype: string): boolean {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    return allowedTypes.includes(mimetype);
  }

  /**
   * Validate PDF file
   */
  isValidPdfFile(mimetype: string): boolean {
    return mimetype === 'application/pdf';
  }

  /**
   * Delete a file from storage
   */
  async deleteFile(filename: string): Promise<void> {
    const filePath = path.join(this.uploadDir, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  /**
   * Get file size in bytes
   */
  getFileSize(filename: string): number {
    const filePath = path.join(this.uploadDir, filename);
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      return stats.size;
    }
    return 0;
  }

  /**
   * Process uploaded file and return metadata
   */
  processUploadedFile(file: any) {
    return {
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      url: this.getFileUrl(file.filename),
      uploadedAt: new Date(),
    };
  }
}
