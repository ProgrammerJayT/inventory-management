import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateStockTakeDto,
  RecordStockTakeItemDto,
  CompleteStockTakeDto,
} from './dto';

@Injectable()
export class StockTakesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateStockTakeDto, conductedById: string) {
    return this.prisma.stockTake.create({
      data: {
        name: dto.name,
        notes: dto.notes,
        conductedById,
        stockTakeItems: {
          create: dto.items.map((item) => ({
            expectedQuantity: item.expectedQuantity,
          })),
        },
      },
      include: { stockTakeItems: true, conductedBy: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async findAll(status?: string) {
    const where: any = {};
    if (status) where.statusId = status;

    return this.prisma.stockTake.findMany({
      where,
      include: {
        conductedBy: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { stockTakeItems: true } },
      },
      orderBy: { startedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const stockTake = await this.prisma.stockTake.findUnique({
      where: { id },
      include: {
        conductedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        stockTakeItems: true,
      },
    });

    if (!stockTake) {
      throw new NotFoundException(`Stock take #${id} not found`);
    }

    return stockTake;
  }

  async recordItem(
    stockTakeId: string,
    itemId: string,
    dto: RecordStockTakeItemDto,
  ) {
    const stockTake = await this.findOne(stockTakeId);

    if (stockTake.statusId !== 'IN_PROGRESS') {
      throw new BadRequestException('Stock take is not in progress');
    }

    const item = stockTake.stockTakeItems.find((i) => i.id === itemId);
    if (!item) {
      throw new NotFoundException(`Stock take item #${itemId} not found`);
    }

    return this.prisma.stockTakeItem.update({
      where: { id: itemId },
      data: {
        actualQuantity: dto.actualQuantity,
        discrepancy: dto.actualQuantity - item.expectedQuantity,
        notes: dto.notes,
      },
    });
  }

  async complete(id: string, dto: CompleteStockTakeDto, userId: string) {
    const stockTake = await this.findOne(id);

    if (stockTake.statusId !== 'IN_PROGRESS') {
      throw new BadRequestException('Stock take is not in progress');
    }

    // Check all items have been recorded
    const unrecorded = stockTake.stockTakeItems.filter(
      (item) => item.actualQuantity === null,
    );

    if (unrecorded.length > 0) {
      throw new BadRequestException(
        `${unrecorded.length} item(s) have not been counted yet`,
      );
    }

    // Log adjustments for discrepancies
    for (const item of stockTake.stockTakeItems) {
      if (item.discrepancy && item.discrepancy !== 0) {
        await this.prisma.stockAdjustment.create({
          data: {
            previousQuantity: item.expectedQuantity,
            newQuantity: item.actualQuantity!,
            reasonId: 'STOCK_TAKE',
            notes: `Stock take: ${stockTake.name}. ${item.notes || ''}`,
            rawMaterialId: id, // This would need to be tracked per item in a real implementation
            adjustedById: userId,
          },
        });

        await this.prisma.stockMovement.create({
          data: {
            movementTypeId: 'ADJUSTED',
            quantity: item.discrepancy,
            referenceId: stockTake.id,
            notes: `Stock take adjustment: ${stockTake.name}`,
          },
        });
      }
    }

    return this.prisma.stockTake.update({
      where: { id },
      data: {
        statusId: 'COMPLETED',
        completedAt: new Date(),
        notes: dto.notes || stockTake.notes,
      },
      include: {
        stockTakeItems: true,
        conductedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async cancel(id: string) {
    await this.findOne(id);
    return this.prisma.stockTake.update({
      where: { id },
      data: { statusId: 'CANCELLED' },
    });
  }
}
