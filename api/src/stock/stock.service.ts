import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStockItemDto, UpdateStockItemDto } from './dto';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class StockService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async receive(dto: CreateStockItemDto) {
    const stockItem = await this.prisma.stockItem.create({
      data: {
        quantity: dto.quantity,
        batchNumber: dto.batchNumber,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        rawMaterialId: dto.rawMaterialId,
        storageLocationId: dto.storageLocationId,
      },
      include: {
        rawMaterial: { select: { id: true, name: true, sku: true, unit: true } },
        storageLocation: { select: { id: true, name: true } },
      },
    });

    // Log movement
    await this.prisma.stockMovement.create({
      data: {
        movementTypeId: 'RECEIVED',
        quantity: dto.quantity,
        referenceId: stockItem.id,
        notes: `Received ${dto.quantity} into ${stockItem.storageLocation.name}`,
      },
    });

    // Notify connected clients
    this.eventsGateway.emitStockUpdate('stock:received', stockItem);

    return stockItem;
  }

  async findAll(filters?: {
    rawMaterialId?: string;
    storageLocationId?: string;
    batchNumber?: string;
  }) {
    const where: any = {};

    if (filters?.rawMaterialId) where.rawMaterialId = filters.rawMaterialId;
    if (filters?.storageLocationId) where.storageLocationId = filters.storageLocationId;
    if (filters?.batchNumber) {
      where.batchNumber = { contains: filters.batchNumber, mode: 'insensitive' };
    }

    return this.prisma.stockItem.findMany({
      where,
      include: {
        rawMaterial: { select: { id: true, name: true, sku: true, unit: true, minStock: true } },
        storageLocation: { select: { id: true, name: true } },
      },
      orderBy: { receivedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const stockItem = await this.prisma.stockItem.findUnique({
      where: { id },
      include: {
        rawMaterial: { include: { supplier: true } },
        storageLocation: true,
      },
    });

    if (!stockItem) {
      throw new NotFoundException(`Stock item #${id} not found`);
    }

    return stockItem;
  }

  async update(id: string, dto: UpdateStockItemDto) {
    await this.findOne(id);
    return this.prisma.stockItem.update({
      where: { id },
      data: {
        ...dto,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      },
      include: {
        rawMaterial: { select: { id: true, name: true, sku: true, unit: true } },
        storageLocation: { select: { id: true, name: true } },
      },
    });
  }

  async getStockSummary() {
    const materials = await this.prisma.rawMaterial.findMany({
      where: { isActive: true },
      include: {
        stockItems: true,
        supplier: { select: { id: true, name: true } },
      },
    });

    return materials.map((material) => {
      const totalStock = material.stockItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );

      return {
        id: material.id,
        sku: material.sku,
        name: material.name,
        type: material.typeId,
        unit: material.unitId,
        totalStock,
        minStock: material.minStock,
        isLowStock: totalStock <= material.minStock,
        supplier: material.supplier,
        batchCount: material.stockItems.length,
      };
    });
  }
}
