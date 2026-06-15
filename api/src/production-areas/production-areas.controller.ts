import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProductionAreasService } from './production-areas.service';
import { CreateProductionAreaDto, UpdateProductionAreaDto } from './dto';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles } from '../auth/decorators';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('production-areas')
export class ProductionAreasController {
  constructor(private productionAreasService: ProductionAreasService) {}

  @Roles('ADMIN', 'MANAGER')
  @Post()
  create(@Body() dto: CreateProductionAreaDto) {
    return this.productionAreasService.create(dto);
  }

  @Get()
  findAll(@Query('includeInactive') includeInactive?: string) {
    return this.productionAreasService.findAll(includeInactive === 'true');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productionAreasService.findOne(id);
  }

  @Roles('ADMIN', 'MANAGER')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProductionAreaDto) {
    return this.productionAreasService.update(id, dto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productionAreasService.remove(id);
  }
}
