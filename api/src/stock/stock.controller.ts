import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StockService } from './stock.service';
import { CreateStockItemDto, UpdateStockItemDto } from './dto';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles } from '../auth/decorators';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stock')
export class StockController {
  constructor(private stockService: StockService) {}

  @Post('receive')
  receive(@Body() dto: CreateStockItemDto) {
    return this.stockService.receive(dto);
  }

  @Get()
  findAll(
    @Query('rawMaterialId') rawMaterialId?: string,
    @Query('storageLocationId') storageLocationId?: string,
    @Query('batchNumber') batchNumber?: string,
  ) {
    return this.stockService.findAll({ rawMaterialId, storageLocationId, batchNumber });
  }

  @Get('summary')
  getSummary() {
    return this.stockService.getStockSummary();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.stockService.findOne(id);
  }

  @Roles('ADMIN', 'MANAGER', 'WAREHOUSE_STAFF')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateStockItemDto) {
    return this.stockService.update(id, dto);
  }
}
