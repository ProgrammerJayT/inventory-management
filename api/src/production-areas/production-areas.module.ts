import { Module } from '@nestjs/common';
import { ProductionAreasService } from './production-areas.service';
import { ProductionAreasController } from './production-areas.controller';

@Module({
  controllers: [ProductionAreasController],
  providers: [ProductionAreasService],
  exports: [ProductionAreasService],
})
export class ProductionAreasModule {}
