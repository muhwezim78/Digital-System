import { IsUUID, IsNumber, Min } from 'class-validator';

export class CreatePayoutDto {
  @IsUUID()
  taskId: string;

  @IsUUID()
  engineerId: string;

  @IsNumber()
  @Min(0)
  amount: number;
}
