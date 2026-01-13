import { IsString, IsUUID } from 'class-validator';

export class IssueItemDto {
  @IsString()
  serialNumber: string;

  @IsUUID()
  engineerId: string;
}
