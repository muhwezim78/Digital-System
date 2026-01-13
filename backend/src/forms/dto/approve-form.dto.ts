import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ApproveFormDto {
  @IsBoolean()
  isApproved: boolean;

  @IsOptional()
  @IsString()
  comments?: string;

  @IsOptional()
  @IsString()
  supervisorSignature?: string;
}
