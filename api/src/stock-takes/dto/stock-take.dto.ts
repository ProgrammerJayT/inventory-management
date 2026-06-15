import { IsString, IsOptional, IsNumber, IsArray, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class StockTakeItemInput {
  @IsString()
  stockItemId: string;

  @IsNumber()
  @Min(0)
  expectedQuantity: number;
}

export class CreateStockTakeDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockTakeItemInput)
  items: StockTakeItemInput[];
}

export class RecordStockTakeItemDto {
  @IsNumber()
  @Min(0)
  actualQuantity: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CompleteStockTakeDto {
  @IsOptional()
  @IsString()
  notes?: string;
}
