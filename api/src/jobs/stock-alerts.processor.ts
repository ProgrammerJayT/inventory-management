import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';
import { EventsGateway } from '../events/events.gateway';

@Processor('stock-alerts')
export class StockAlertsProcessor extends WorkerHost {
  private readonly logger = new Logger('StockAlertsProcessor');

  constructor(
    private mailService: MailService,
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {
    super();
  }

  async process(job: Job) {
    switch (job.name) {
      case 'check-low-stock':
        return this.checkLowStock();
      case 'check-expiring':
        return this.checkExpiring();
      case 'send-low-stock-email':
        return this.sendLowStockEmail(job.data);
      default:
        this.logger.warn(`Unknown job: ${job.name}`);
    }
  }

  private async checkLowStock() {
    this.logger.log('Checking low stock levels...');

    const materials = await this.prisma.rawMaterial.findMany({
      where: { isActive: true },
      include: { stockItems: true },
    });

    const lowStockItems = materials.filter((material) => {
      const total = material.stockItems.reduce((sum, i) => sum + i.quantity, 0);
      return total <= material.minStock;
    });

    if (lowStockItems.length > 0) {
      this.eventsGateway.emitLowStockAlert({
        count: lowStockItems.length,
        items: lowStockItems.map((m) => ({
          id: m.id,
          name: m.name,
          sku: m.sku,
        })),
      });
    }

    return { lowStockCount: lowStockItems.length };
  }

  private async checkExpiring() {
    this.logger.log('Checking expiring items...');

    const thirtyDays = new Date();
    thirtyDays.setDate(thirtyDays.getDate() + 30);

    const expiringItems = await this.prisma.stockItem.findMany({
      where: {
        expiryDate: { lte: thirtyDays, gte: new Date() },
      },
      include: {
        rawMaterial: { select: { name: true, sku: true } },
      },
    });

    return { expiringCount: expiringItems.length };
  }

  private async sendLowStockEmail(data: {
    to: string;
    material: { name: string; sku: string; currentStock: number; minStock: number };
  }) {
    await this.mailService.sendLowStockAlert(data.to, data.material);
  }
}
