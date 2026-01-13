import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FormsService } from './forms.service';
import { SubmitFormDto } from './dto/submit-form.dto';
import { ApproveFormDto } from './dto/approve-form.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/entities/user.entity';

@Controller('forms')
@UseGuards(AuthGuard('jwt'))
export class FormsController {
  constructor(private readonly formsService: FormsService) {}

  @Get('schema/:type')
  getSchema(@Param('type') type: string) {
    return this.formsService.getFormSchema(type.toUpperCase());
  }

  @Post('submit')
  submit(@Body() submitFormDto: SubmitFormDto) {
    return this.formsService.submit(submitFormDto);
  }

  @Get('task/:taskId')
  findByTask(@Param('taskId') taskId: string) {
    return this.formsService.findByTask(taskId);
  }

  @Patch(':id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPERVISOR, UserRole.ADMIN)
  approve(@Param('id') id: string, @Body() approveFormDto: ApproveFormDto) {
    return this.formsService.approve(id, approveFormDto);
  }
}
