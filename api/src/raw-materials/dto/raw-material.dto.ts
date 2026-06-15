import {
  IsString,
  IsOptional,
  IsIn,
  IsNumber,
  IsBoolean,
  Min,
} from 'class-validator';

export const MATERIAL_TYPES = ['RAW_MATERIAL', 'PACKAGING', 'CONSUMABLE'] as const;
export const UNITS_OF_MEASURE = ['KG', 'GRAMS', 'LITRES', 'ML', 'PIECES', 'BAGS', 'BOXES', 'PALLETS'] as const;

export class CreateRawMaterialDto {
  @IsString()
  sku: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsIn(MATERIAL_TYPES)
  typeId: string;

  @IsString()
  @IsIn(UNITS_OF_MEASURE)
  unitId: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;

  @IsString()
  supplierId: string;
}

export class UpdateRawMaterialDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @IsIn(MATERIAL_TYPES)
  typeId?: string;

  @IsOptional()
  @IsString()
  @IsIn(UNITS_OF_MEASURE)
  unitId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;

  @IsOptional()
  @IsString()
  supplierId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
