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
import { MaterialIssuesService } from './material-issues.service';
import { CreateMaterialIssueDto, UpdateMaterialIssueDto } from './dto';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { Roles, CurrentUser } from '../auth/decorators';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('material-issues')
export class MaterialIssuesController {
  constructor(private materialIssuesService: MaterialIssuesService) {}

  @Post()
  create(
    @Body() dto: CreateMaterialIssueDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.materialIssuesService.create(dto, userId);
  }

  @Get()
  findAll(
    @Query('rawMaterialId') rawMaterialId?: string,
    @Query('productionAreaId') productionAreaId?: string,
    @Query('status') status?: string,
  ) {
    return this.materialIssuesService.findAll({
      rawMaterialId,
      productionAreaId,
      status,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.materialIssuesService.findOne(id);
  }

  @Roles('ADMIN', 'MANAGER')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMaterialIssueDto) {
    return this.materialIssuesService.update(id, dto);
  }
}
