import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReconciliationService {
  constructor(private prisma: PrismaService) {}

  async getReport(startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const [received, issued, adjustments, movements] = await Promise.all([
      // Total received
      this.prisma.stockMovement.findMany({
        where: {
          movementTypeId: 'RECEIVED',
          createdAt: { gte: start, lte: end },
        },
      }),
      // Total issued
      this.prisma.stockMovement.findMany({
        where: {
          movementTypeId: 'ISSUED',
          createdAt: { gte: start, lte: end },
        },
      }),
      // Adjustments
      this.prisma.stockAdjustment.findMany({
        where: { createdAt: { gte: start, lte: end } },
        include: {
          rawMaterial: { select: { id: true, name: true, sku: true } },
          adjustedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      // All movements for the period
      this.prisma.stockMovement.findMany({
        where: { createdAt: { gte: start, lte: end } },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const totalReceived = received.reduce((sum, m) => sum + m.quantity, 0);
    const totalIssued = issued.reduce((sum, m) => sum + m.quantity, 0);
    const totalAdjustments = adjustments.reduce(
      (sum, a) => sum + (a.newQuantity - a.previousQuantity),
      0,
    );

    return {
      period: { startDate: start, endDate: end },
      summary: {
        totalReceived,
        totalIssued,
        totalAdjustments,
        netChange: totalReceived - totalIssued + totalAdjustments,
      },
      adjustments,
      movements,
      discrepancies: adjustments.filter(
        (a) => a.newQuantity !== a.previousQuantity,
      ),
    };
  }

  async getMovementHistory(filters?: {
    movementType?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }) {
    const where: any = {};

    if (filters?.movementType) {
      where.movementTypeId = filters.movementType;
    }
    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
      if (filters.endDate) {
        const end = new Date(filters.endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    return this.prisma.stockMovement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters?.limit || 100,
    });
  }
}
