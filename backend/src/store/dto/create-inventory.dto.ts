import { IsString, IsOptional } from 'class-validator';

export class CreateInventoryDto {
  @IsString()
  itemName: string;

  @IsString()
  serialNumber: string;

  @IsOptional()
  @IsString()
  qrCode?: string;

  @IsOptional()
  @IsString()
  model?: string;
}
