import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStorageLocationDto, UpdateStorageLocationDto } from './dto';

@Injectable()
export class StorageLocationsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateStorageLocationDto) {
    return this.prisma.storageLocation.create({ data: dto });
  }

  async findAll(includeInactive = false) {
    return this.prisma.storageLocation.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: { _count: { select: { stockItems: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const location = await this.prisma.storageLocation.findUnique({
      where: { id },
      include: {
        stockItems: {
          include: { rawMaterial: { select: { id: true, name: true, sku: true, unit: true } } },
        },
      },
    });

    if (!location) {
      throw new NotFoundException(`Storage location #${id} not found`);
    }

    return location;
  }

  async update(id: string, dto: UpdateStorageLocationDto) {
    await this.findOne(id);
    return this.prisma.storageLocation.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.storageLocation.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
