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
import { StorageLocationsService } from './storage-locations.service';
import { CreateStorageLocationDto, UpdateStorageLocationDto } from './dto';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles } from '../auth/decorators';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('storage-locations')
export class StorageLocationsController {
  constructor(private storageLocationsService: StorageLocationsService) {}

  @Roles('ADMIN', 'MANAGER')
  @Post()
  create(@Body() dto: CreateStorageLocationDto) {
    return this.storageLocationsService.create(dto);
  }

  @Get()
  findAll(@Query('includeInactive') includeInactive?: string) {
    return this.storageLocationsService.findAll(includeInactive === 'true');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.storageLocationsService.findOne(id);
  }

  @Roles('ADMIN', 'MANAGER')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateStorageLocationDto) {
    return this.storageLocationsService.update(id, dto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.storageLocationsService.remove(id);
  }
}
