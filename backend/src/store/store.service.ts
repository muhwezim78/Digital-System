import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory, InventoryStatus } from './entities/inventory.entity';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { IssueItemDto } from './dto/issue-item.dto';

@Injectable()
export class StoreService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
  ) {}

  async create(createInventoryDto: CreateInventoryDto) {
    const inventory = this.inventoryRepository.create(createInventoryDto);
    return this.inventoryRepository.save(inventory);
  }

  async findAll(status?: InventoryStatus) {
    const query = this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.currentHolder', 'holder');

    if (status) {
      query.where('inventory.status = :status', { status });
    }

    return query.getMany();
  }

  async issueItem(issueItemDto: IssueItemDto) {
    const { serialNumber, engineerId } = issueItemDto;

    const item = await this.inventoryRepository.findOne({
      where: { serialNumber },
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    if (item.status !== InventoryStatus.IN_STORE) {
      throw new BadRequestException('Item is not available for issue');
    }

    item.currentHolderId = engineerId;
    item.status = InventoryStatus.ISSUED;

    return this.inventoryRepository.save(item);
  }

  async returnItem(serialNumber: string) {
    const item = await this.inventoryRepository.findOne({
      where: { serialNumber },
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    item.currentHolderId = null;
    item.status = InventoryStatus.RETURNED;

    return this.inventoryRepository.save(item);
  }

  async getEngineerInventory(engineerId: string) {
    return this.inventoryRepository.find({
      where: {
        currentHolderId: engineerId,
        status: InventoryStatus.ISSUED,
      },
    });
  }
}
