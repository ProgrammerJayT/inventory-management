import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger('MailService');

  constructor(private mailerService: MailerService) {}

  async sendLowStockAlert(to: string, material: { name: string; sku: string; currentStock: number; minStock: number }) {
    try {
      await this.mailerService.sendMail({
        to,
        subject: `Low Stock Alert: ${material.name} (${material.sku})`,
        html: `
          <h2>Low Stock Alert</h2>
          <p>The following material is below minimum stock level:</p>
          <table border="1" cellpadding="8" cellspacing="0">
            <tr><td><strong>Material</strong></td><td>${material.name}</td></tr>
            <tr><td><strong>SKU</strong></td><td>${material.sku}</td></tr>
            <tr><td><strong>Current Stock</strong></td><td>${material.currentStock}</td></tr>
            <tr><td><strong>Minimum Stock</strong></td><td>${material.minStock}</td></tr>
          </table>
          <p>Please arrange for restocking.</p>
        `,
      });
      this.logger.log(`Low stock alert sent to ${to} for ${material.sku}`);
    } catch (error) {
      this.logger.error(`Failed to send low stock alert: ${error.message}`);
    }
  }

  async sendStockTakeReport(to: string, report: { name: string; itemCount: number; discrepancies: number; completedAt: Date }) {
    try {
      await this.mailerService.sendMail({
        to,
        subject: `Stock Take Completed: ${report.name}`,
        html: `
          <h2>Stock Take Report</h2>
          <table border="1" cellpadding="8" cellspacing="0">
            <tr><td><strong>Name</strong></td><td>${report.name}</td></tr>
            <tr><td><strong>Items Counted</strong></td><td>${report.itemCount}</td></tr>
            <tr><td><strong>Discrepancies Found</strong></td><td>${report.discrepancies}</td></tr>
            <tr><td><strong>Completed</strong></td><td>${report.completedAt.toISOString()}</td></tr>
          </table>
        `,
      });
      this.logger.log(`Stock take report sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send stock take report: ${error.message}`);
    }
  }

  async sendWelcomeEmail(to: string, name: string) {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Welcome to Inventory Management System',
        html: `
          <h2>Welcome to Inventory Management System, ${name}!</h2>
          <p>Your account has been created for the Inventory Management System.</p>
          <p>You can now log in and start managing inventory.</p>
        `,
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email: ${error.message}`);
    }
  }
}
