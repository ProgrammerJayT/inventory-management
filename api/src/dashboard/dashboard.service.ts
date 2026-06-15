import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const [
      totalMaterials,
      totalSuppliers,
      totalLocations,
      totalProductionAreas,
      recentMovements,
      pendingIssues,
    ] = await Promise.all([
      this.prisma.rawMaterial.count({ where: { isActive: true } }),
      this.prisma.supplier.count({ where: { isActive: true } }),
      this.prisma.storageLocation.count({ where: { isActive: true } }),
      this.prisma.productionArea.count({ where: { isActive: true } }),
      this.prisma.stockMovement.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      this.prisma.materialIssue.count({ where: { statusId: 'ISSUED' } }),
    ]);

    // Calculate total stock and low stock items
    const materials = await this.prisma.rawMaterial.findMany({
      where: { isActive: true },
      include: { stockItems: true },
    });

    let totalStockValue = 0;
    const lowStockItems: any[] = [];

    for (const material of materials) {
      const totalQty = material.stockItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
      totalStockValue += totalQty;

      if (totalQty <= material.minStock) {
        lowStockItems.push({
          id: material.id,
          name: material.name,
          sku: material.sku,
          unit: material.unitId,
          currentStock: totalQty,
          minStock: material.minStock,
        });
      }
    }

    // Expiring items (within 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const expiringItems = await this.prisma.stockItem.findMany({
      where: {
        expiryDate: {
          lte: thirtyDaysFromNow,
          gte: new Date(),
        },
      },
      include: {
        rawMaterial: { select: { id: true, name: true, sku: true } },
        storageLocation: { select: { id: true, name: true } },
      },
      orderBy: { expiryDate: 'asc' },
    });

    return {
      counts: {
        totalMaterials,
        totalSuppliers,
        totalLocations,
        totalProductionAreas,
        pendingIssues,
      },
      totalStockValue,
      lowStockItems,
      lowStockCount: lowStockItems.length,
      expiringItems,
      expiringCount: expiringItems.length,
      recentMovements,
    };
  }
}
