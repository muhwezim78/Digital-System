import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { UploadService } from './upload.service';

@Controller('upload')
@UseGuards(AuthGuard('jwt'))
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('photo')
  @UseInterceptors(FileInterceptor('file'))
  uploadPhoto(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (!this.uploadService.isValidImageFile(file.mimetype)) {
      throw new BadRequestException('Only image files are allowed');
    }

    return this.uploadService.processUploadedFile(file);
  }

  @Post('photos')
  @UseInterceptors(FilesInterceptor('files', 10))
  uploadPhotos(@UploadedFiles() files: any[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    return files.map((file) => {
      if (!this.uploadService.isValidImageFile(file.mimetype)) {
        throw new BadRequestException(`Invalid file type: ${file.originalname}`);
      }
      return this.uploadService.processUploadedFile(file);
    });
  }

  @Post('signature')
  @UseInterceptors(FileInterceptor('file'))
  uploadSignature(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (!this.uploadService.isValidImageFile(file.mimetype) && 
        !this.uploadService.isValidPdfFile(file.mimetype)) {
      throw new BadRequestException('Only image or PDF files are allowed for signatures');
    }

    return this.uploadService.processUploadedFile(file);
  }
}
