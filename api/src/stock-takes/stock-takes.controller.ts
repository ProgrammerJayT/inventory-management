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
import { StockTakesService } from './stock-takes.service';
import { CreateStockTakeDto, RecordStockTakeItemDto, CompleteStockTakeDto } from './dto';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles, CurrentUser } from '../auth/decorators';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stock-takes')
export class StockTakesController {
  constructor(private stockTakesService: StockTakesService) {}

  @Post()
  create(
    @Body() dto: CreateStockTakeDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.stockTakesService.create(dto, userId);
  }

  @Get()
  findAll(@Query('status') status?: string) {
    return this.stockTakesService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.stockTakesService.findOne(id);
  }

  @Patch(':stockTakeId/items/:itemId')
  recordItem(
    @Param('stockTakeId') stockTakeId: string,
    @Param('itemId') itemId: string,
    @Body() dto: RecordStockTakeItemDto,
  ) {
    return this.stockTakesService.recordItem(stockTakeId, itemId, dto);
  }

  @Roles('ADMIN', 'MANAGER')
  @Post(':id/complete')
  complete(
    @Param('id') id: string,
    @Body() dto: CompleteStockTakeDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.stockTakesService.complete(id, dto, userId);
  }

  @Roles('ADMIN', 'MANAGER')
  @Post(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.stockTakesService.cancel(id);
  }
}
