import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { StoreService } from './store.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { IssueItemDto } from './dto/issue-item.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/entities/user.entity';
import { InventoryStatus } from './entities/inventory.entity';

@Controller('store')
@UseGuards(AuthGuard('jwt'))
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Post('inventory')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STORE_MANAGER, UserRole.ADMIN)
  create(@Body() createInventoryDto: CreateInventoryDto) {
    return this.storeService.create(createInventoryDto);
  }

  @Get('inventory')
  findAll(@Query('status') status?: InventoryStatus) {
    return this.storeService.findAll(status);
  }

  @Post('issue')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STORE_MANAGER, UserRole.ADMIN)
  issueItem(@Body() issueItemDto: IssueItemDto) {
    return this.storeService.issueItem(issueItemDto);
  }

  @Patch('return/:serialNumber')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STORE_MANAGER, UserRole.ADMIN)
  returnItem(@Param('serialNumber') serialNumber: string) {
    return this.storeService.returnItem(serialNumber);
  }

  @Get('engineer/:engineerId')
  getEngineerInventory(@Param('engineerId') engineerId: string) {
    return this.storeService.getEngineerInventory(engineerId);
  }
}
