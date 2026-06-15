import { IsString, IsOptional, IsNumber, IsIn, Min } from 'class-validator';

export const ISSUE_STATUSES = ['ISSUED', 'RECONCILED', 'RETURNED'] as const;

export class CreateMaterialIssueDto {
  @IsNumber()
  @Min(0.01)
  quantity: number;

  @IsString()
  rawMaterialId: string;

  @IsString()
  productionAreaId: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateMaterialIssueDto {
  @IsOptional()
  @IsString()
  @IsIn(ISSUE_STATUSES)
  statusId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
