import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaterialIssueDto, UpdateMaterialIssueDto } from './dto';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class MaterialIssuesService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async create(dto: CreateMaterialIssueDto, issuedById: string) {
    // Calculate total available stock for this material
    const stockItems = await this.prisma.stockItem.findMany({
      where: { rawMaterialId: dto.rawMaterialId },
    });

    const totalAvailable = stockItems.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    if (totalAvailable < dto.quantity) {
      throw new BadRequestException(
        `Insufficient stock. Available: ${totalAvailable}, Requested: ${dto.quantity}`,
      );
    }

    // Deduct stock using FIFO (oldest first)
    let remainingToDeduct = dto.quantity;
    const sortedItems = stockItems.sort(
      (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime(),
    );

    for (const item of sortedItems) {
      if (remainingToDeduct <= 0) break;

      const deduction = Math.min(item.quantity, remainingToDeduct);
      await this.prisma.stockItem.update({
        where: { id: item.id },
        data: { quantity: item.quantity - deduction },
      });
      remainingToDeduct -= deduction;
    }

    // Remove empty stock items
    await this.prisma.stockItem.deleteMany({
      where: { rawMaterialId: dto.rawMaterialId, quantity: 0 },
    });

    // Create the issue record
    const issue = await this.prisma.materialIssue.create({
      data: {
        quantity: dto.quantity,
        notes: dto.notes,
        rawMaterialId: dto.rawMaterialId,
        productionAreaId: dto.productionAreaId,
        issuedById,
      },
      include: {
        rawMaterial: { select: { id: true, name: true, sku: true, unit: true } },
        productionArea: { select: { id: true, name: true } },
        issuedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    // Log movement
    await this.prisma.stockMovement.create({
      data: {
        movementTypeId: 'ISSUED',
        quantity: dto.quantity,
        referenceId: issue.id,
        notes: `Issued ${dto.quantity} of ${issue.rawMaterial.name} to ${issue.productionArea.name}`,
      },
    });

    // Notify connected clients
    this.eventsGateway.emitStockUpdate('stock:issued', issue);

    return issue;
  }

  async findAll(filters?: {
    rawMaterialId?: string;
    productionAreaId?: string;
    status?: string;
  }) {
    const where: any = {};

    if (filters?.rawMaterialId) where.rawMaterialId = filters.rawMaterialId;
    if (filters?.productionAreaId) where.productionAreaId = filters.productionAreaId;
    if (filters?.status) where.statusId = filters.status;

    return this.prisma.materialIssue.findMany({
      where,
      include: {
        rawMaterial: { select: { id: true, name: true, sku: true, unit: true } },
        productionArea: { select: { id: true, name: true } },
        issuedBy: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { issuedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const issue = await this.prisma.materialIssue.findUnique({
      where: { id },
      include: {
        rawMaterial: { include: { supplier: true } },
        productionArea: true,
        issuedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!issue) {
      throw new NotFoundException(`Material issue #${id} not found`);
    }

    return issue;
  }

  async update(id: string, dto: UpdateMaterialIssueDto) {
    const issue = await this.findOne(id);

    // If returning material, add stock back
    if (dto.statusId === 'RETURNED' && issue.statusId === 'ISSUED') {
      // Find or create stock item to return to
      const existingStock = await this.prisma.stockItem.findFirst({
        where: { rawMaterialId: issue.rawMaterialId },
        orderBy: { receivedAt: 'desc' },
      });

      if (existingStock) {
        await this.prisma.stockItem.update({
          where: { id: existingStock.id },
          data: { quantity: existingStock.quantity + issue.quantity },
        });
      }

      // Log return movement
      await this.prisma.stockMovement.create({
        data: {
          movementTypeId: 'RETURNED',
          quantity: issue.quantity,
          referenceId: issue.id,
          notes: `Returned ${issue.quantity} of ${issue.rawMaterial.name}`,
        },
      });
    }

    return this.prisma.materialIssue.update({
      where: { id },
      data: dto,
      include: {
        rawMaterial: { select: { id: true, name: true, sku: true, unit: true } },
        productionArea: { select: { id: true, name: true } },
        issuedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }
}
