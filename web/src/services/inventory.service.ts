import api from './api';
import type {
  Supplier,
  RawMaterial,
  StorageLocation,
  StockItem,
  ProductionArea,
  MaterialIssue,
  StockSummaryItem,
  DashboardOverview,
  ReconciliationReport,
  StockMovement,
} from '../types';

// ---- Suppliers ----
export const suppliersService = {
  getAll: (includeInactive = false) =>
    api.get<Supplier[]>('/suppliers', { params: { includeInactive } }).then((r) => r.data),
  getOne: (id: string) => api.get<Supplier>(`/suppliers/${id}`).then((r) => r.data),
  create: (data: Partial<Supplier>) => api.post<Supplier>('/suppliers', data).then((r) => r.data),
  update: (id: string, data: Partial<Supplier>) =>
    api.patch<Supplier>(`/suppliers/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/suppliers/${id}`).then((r) => r.data),
};

// ---- Raw Materials ----
export const rawMaterialsService = {
  getAll: (params?: { type?: string; supplierId?: string; search?: string }) =>
    api.get<RawMaterial[]>('/raw-materials', { params }).then((r) => r.data),
  getOne: (id: string) => api.get<RawMaterial>(`/raw-materials/${id}`).then((r) => r.data),
  create: (data: Partial<RawMaterial>) =>
    api.post<RawMaterial>('/raw-materials', data).then((r) => r.data),
  update: (id: string, data: Partial<RawMaterial>) =>
    api.patch<RawMaterial>(`/raw-materials/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/raw-materials/${id}`).then((r) => r.data),
  getLowStock: () => api.get<RawMaterial[]>('/raw-materials/low-stock').then((r) => r.data),
};

// ---- Storage Locations ----
export const storageLocationsService = {
  getAll: (includeInactive = false) =>
    api.get<StorageLocation[]>('/storage-locations', { params: { includeInactive } }).then((r) => r.data),
  getOne: (id: string) => api.get<StorageLocation>(`/storage-locations/${id}`).then((r) => r.data),
  create: (data: Partial<StorageLocation>) =>
    api.post<StorageLocation>('/storage-locations', data).then((r) => r.data),
  update: (id: string, data: Partial<StorageLocation>) =>
    api.patch<StorageLocation>(`/storage-locations/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/storage-locations/${id}`).then((r) => r.data),
};

// ---- Stock ----
export const stockService = {
  getAll: (params?: { rawMaterialId?: string; storageLocationId?: string; batchNumber?: string }) =>
    api.get<StockItem[]>('/stock', { params }).then((r) => r.data),
  getOne: (id: string) => api.get<StockItem>(`/stock/${id}`).then((r) => r.data),
  receive: (data: { quantity: number; batchNumber?: string; expiryDate?: string; rawMaterialId: string; storageLocationId: string }) =>
    api.post<StockItem>('/stock/receive', data).then((r) => r.data),
  update: (id: string, data: Partial<StockItem>) =>
    api.patch<StockItem>(`/stock/${id}`, data).then((r) => r.data),
  getSummary: () => api.get<StockSummaryItem[]>('/stock/summary').then((r) => r.data),
};

// ---- Production Areas ----
export const productionAreasService = {
  getAll: (includeInactive = false) =>
    api.get<ProductionArea[]>('/production-areas', { params: { includeInactive } }).then((r) => r.data),
  getOne: (id: string) => api.get<ProductionArea>(`/production-areas/${id}`).then((r) => r.data),
  create: (data: Partial<ProductionArea>) =>
    api.post<ProductionArea>('/production-areas', data).then((r) => r.data),
  update: (id: string, data: Partial<ProductionArea>) =>
    api.patch<ProductionArea>(`/production-areas/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/production-areas/${id}`).then((r) => r.data),
};

// ---- Material Issues ----
export const materialIssuesService = {
  getAll: (params?: { rawMaterialId?: string; productionAreaId?: string; status?: string }) =>
    api.get<MaterialIssue[]>('/material-issues', { params }).then((r) => r.data),
  getOne: (id: string) => api.get<MaterialIssue>(`/material-issues/${id}`).then((r) => r.data),
  create: (data: { quantity: number; rawMaterialId: string; productionAreaId: string; notes?: string }) =>
    api.post<MaterialIssue>('/material-issues', data).then((r) => r.data),
  update: (id: string, data: { statusId?: string; notes?: string }) =>
    api.patch<MaterialIssue>(`/material-issues/${id}`, data).then((r) => r.data),
};

// ---- Dashboard ----
export const dashboardService = {
  getOverview: () => api.get<DashboardOverview>('/dashboard').then((r) => r.data),
};

// ---- Reconciliation ----
export const reconciliationService = {
  getReport: (startDate: string, endDate: string) =>
    api.get<ReconciliationReport>('/reconciliation/report', { params: { startDate, endDate } }).then((r) => r.data),
  getMovements: (params?: { movementType?: string; startDate?: string; endDate?: string; limit?: number }) =>
    api.get<StockMovement[]>('/reconciliation/movements', { params }).then((r) => r.data),
};
