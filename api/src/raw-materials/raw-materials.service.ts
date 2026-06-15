import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRawMaterialDto, UpdateRawMaterialDto } from './dto';

@Injectable()
export class RawMaterialsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRawMaterialDto) {
    const existing = await this.prisma.rawMaterial.findUnique({
      where: { sku: dto.sku },
    });

    if (existing) {
      throw new ConflictException(`SKU "${dto.sku}" already exists`);
    }

    return this.prisma.rawMaterial.create({
      data: dto,
      include: { supplier: true },
    });
  }

  async findAll(filters?: {
    type?: string;
    supplierId?: string;
    search?: string;
    includeInactive?: boolean;
  }) {
    const where: any = {};

    if (!filters?.includeInactive) {
      where.isActive = true;
    }
    if (filters?.type) {
      where.type = filters.type;
    }
    if (filters?.supplierId) {
      where.supplierId = filters.supplierId;
    }
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.rawMaterial.findMany({
      where,
      include: {
        supplier: { select: { id: true, name: true } },
        _count: { select: { stockItems: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const material = await this.prisma.rawMaterial.findUnique({
      where: { id },
      include: {
        supplier: true,
        stockItems: { include: { storageLocation: true } },
      },
    });

    if (!material) {
      throw new NotFoundException(`Raw material #${id} not found`);
    }

    return material;
  }

  async update(id: string, dto: UpdateRawMaterialDto) {
    await this.findOne(id);
    return this.prisma.rawMaterial.update({
      where: { id },
      data: dto,
      include: { supplier: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.rawMaterial.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getLowStockItems() {
    const materials = await this.prisma.rawMaterial.findMany({
      where: { isActive: true },
      include: {
        stockItems: true,
        supplier: { select: { id: true, name: true } },
      },
    });

    return materials.filter((material) => {
      const totalStock = material.stockItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
      return totalStock <= material.minStock;
    });
  }
}
