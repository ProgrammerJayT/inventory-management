// ---- Lookup Table Types (string literal unions) ----

export const USER_ROLES = ['ADMIN', 'MANAGER', 'WAREHOUSE_STAFF'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const MATERIAL_TYPES = ['RAW_MATERIAL', 'PACKAGING', 'CONSUMABLE'] as const;
export type MaterialType = (typeof MATERIAL_TYPES)[number];

export const UNITS_OF_MEASURE = ['KG', 'GRAMS', 'LITRES', 'ML', 'PIECES', 'BAGS', 'BOXES', 'PALLETS'] as const;
export type UnitOfMeasure = (typeof UNITS_OF_MEASURE)[number];

export const ISSUE_STATUSES = ['ISSUED', 'RECONCILED', 'RETURNED'] as const;
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const STOCK_TAKE_STATUSES = ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;
export type StockTakeStatus = (typeof STOCK_TAKE_STATUSES)[number];

export const MOVEMENT_TYPES = ['RECEIVED', 'ISSUED', 'ADJUSTED', 'RETURNED', 'TRANSFERRED'] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const ADJUSTMENT_REASONS = ['STOCK_TAKE', 'DAMAGE', 'EXPIRY', 'CORRECTION', 'OTHER'] as const;
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];

// ---- Lookup Table Model ----

export interface LookupItem {
  id: string;
  description?: string;
}

// ---- Models ----

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  isActive: boolean;
  createdAt: string;
  rawMaterials?: RawMaterial[];
  _count?: { rawMaterials: number };
}

export interface RawMaterial {
  id: string;
  sku: string;
  name: string;
  description?: string;
  typeId: MaterialType;
  unitId: UnitOfMeasure;
  minStock: number;
  isActive: boolean;
  supplierId: string;
  supplier?: { id: string; name: string };
  stockItems?: StockItem[];
  _count?: { stockItems: number };
}

export interface StorageLocation {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  _count?: { stockItems: number };
}

export interface StockItem {
  id: string;
  quantity: number;
  batchNumber?: string;
  expiryDate?: string;
  receivedAt: string;
  rawMaterial?: { id: string; name: string; sku: string; unitId: UnitOfMeasure; minStock?: number };
  storageLocation?: { id: string; name: string };
}

export interface ProductionArea {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  _count?: { materialIssues: number };
}

export interface MaterialIssue {
  id: string;
  quantity: number;
  statusId: IssueStatus;
  notes?: string;
  issuedAt: string;
  rawMaterial?: { id: string; name: string; sku: string; unitId: UnitOfMeasure };
  productionArea?: { id: string; name: string };
  issuedBy?: { id: string; firstName: string; lastName: string };
}

export interface StockMovement {
  id: string;
  movementTypeId: MovementType;
  quantity: number;
  referenceId?: string;
  notes?: string;
  createdAt: string;
}

export interface StockSummaryItem {
  id: string;
  sku: string;
  name: string;
  type: MaterialType;
  unit: UnitOfMeasure;
  totalStock: number;
  minStock: number;
  isLowStock: boolean;
  supplier: { id: string; name: string };
  batchCount: number;
}

export interface DashboardOverview {
  counts: {
    totalMaterials: number;
    totalSuppliers: number;
    totalLocations: number;
    totalProductionAreas: number;
    pendingIssues: number;
  };
  totalStockValue: number;
  lowStockItems: {
    id: string;
    name: string;
    sku: string;
    unit: UnitOfMeasure;
    currentStock: number;
    minStock: number;
  }[];
  lowStockCount: number;
  expiringItems: StockItem[];
  expiringCount: number;
  recentMovements: StockMovement[];
}

export interface ReconciliationReport {
  period: { startDate: string; endDate: string };
  summary: {
    totalReceived: number;
    totalIssued: number;
    totalAdjustments: number;
    netChange: number;
  };
  adjustments: any[];
  movements: StockMovement[];
  discrepancies: any[];
}

// ---- Auth ----

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId?: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
}
