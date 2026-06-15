import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductionAreaDto, UpdateProductionAreaDto } from './dto';

@Injectable()
export class ProductionAreasService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateProductionAreaDto) {
    return this.prisma.productionArea.create({ data: dto });
  }

  async findAll(includeInactive = false) {
    return this.prisma.productionArea.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: { _count: { select: { materialIssues: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const area = await this.prisma.productionArea.findUnique({
      where: { id },
      include: {
        materialIssues: {
          include: {
            rawMaterial: { select: { id: true, name: true, sku: true, unit: true } },
            issuedBy: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: { issuedAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!area) {
      throw new NotFoundException(`Production area #${id} not found`);
    }

    return area;
  }

  async update(id: string, dto: UpdateProductionAreaDto) {
    await this.findOne(id);
    return this.prisma.productionArea.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.productionArea.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
