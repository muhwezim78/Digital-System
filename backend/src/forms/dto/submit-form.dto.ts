import { IsString, IsUUID, IsObject, IsArray, IsOptional } from 'class-validator';

export class SubmitFormDto {
  @IsUUID()
  taskId: string;

  @IsString()
  formType: string;

  @IsObject()
  data: Record<string, any>;

  @IsOptional()
  @IsArray()
  images?: string[];

  @IsOptional()
  @IsString()
  signatureUrl?: string;
}
