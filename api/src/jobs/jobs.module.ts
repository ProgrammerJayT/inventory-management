import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { StockAlertsProcessor } from './stock-alerts.processor';
import { MailModule } from '../mail/mail.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'stock-alerts' }),
    MailModule,
    EventsModule,
  ],
  providers: [StockAlertsProcessor],
  exports: [BullModule],
})
export class JobsModule {}
