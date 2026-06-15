import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma';
import { AuthModule } from './auth';
import { SuppliersModule } from './suppliers';
import { RawMaterialsModule } from './raw-materials';
import { StorageLocationsModule } from './storage-locations';
import { StockModule } from './stock';
import { ProductionAreasModule } from './production-areas';
import { MaterialIssuesModule } from './material-issues';
import { StockTakesModule } from './stock-takes';
import { ReconciliationModule } from './reconciliation';
import { DashboardModule } from './dashboard';
import { EventsModule } from './events';
import { MailModule } from './mail';
import { JobsModule } from './jobs';
import { HealthModule } from './health';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({ isGlobal: true }),

    // Rate limiting
    ThrottlerModule.forRoot([{
      ttl: 60000,   // 1 minute window
      limit: 100,   // 100 requests per window
    }]),

    // BullMQ (Redis-backed queues)
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          password: configService.get<string>('REDIS_PASSWORD'),
        },
      }),
    }),

    // Core
    PrismaModule,
    EventsModule,
    MailModule,
    JobsModule,
    HealthModule,

    // Feature modules
    AuthModule,
    SuppliersModule,
    RawMaterialsModule,
    StorageLocationsModule,
    StockModule,
    ProductionAreasModule,
    MaterialIssuesModule,
    StockTakesModule,
    ReconciliationModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
