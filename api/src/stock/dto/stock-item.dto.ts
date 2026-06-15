import { IsString, IsOptional, IsNumber, IsDateString, Min } from 'class-validator';

export class CreateStockItemDto {
  @IsNumber()
  @Min(0)
  quantity: number;

  @IsOptional()
  @IsString()
  batchNumber?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsString()
  rawMaterialId: string;

  @IsString()
  storageLocationId: string;
}

export class UpdateStockItemDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsString()
  batchNumber?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsOptional()
  @IsString()
  storageLocationId?: string;
}
