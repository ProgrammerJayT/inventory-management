/**
 * Centralised query key factory.
 *
 * Convention:  queryKeys.<domain>.all()        → list key
 *              queryKeys.<domain>.lists()      → list with filters
 *              queryKeys.<domain>.detail(id)   → single-entity key
 *
 * Every key is a readonly tuple so TanStack can diff them cheaply.
 */
export const queryKeys = {
  // ── Suppliers ──────────────────────────────────────────
  suppliers: {
    all: () => ['suppliers'] as const,
    lists: (filters?: { includeInactive?: boolean }) =>
      ['suppliers', 'list', filters] as const,
    detail: (id: string) => ['suppliers', 'detail', id] as const,
  },

  // ── Raw Materials ──────────────────────────────────────
  rawMaterials: {
    all: () => ['raw-materials'] as const,
    lists: (filters?: { type?: string; supplierId?: string; search?: string }) =>
      ['raw-materials', 'list', filters] as const,
    detail: (id: string) => ['raw-materials', 'detail', id] as const,
    lowStock: () => ['raw-materials', 'low-stock'] as const,
  },

  // ── Storage Locations ──────────────────────────────────
  storageLocations: {
    all: () => ['storage-locations'] as const,
    lists: (filters?: { includeInactive?: boolean }) =>
      ['storage-locations', 'list', filters] as const,
    detail: (id: string) => ['storage-locations', 'detail', id] as const,
  },

  // ── Stock ──────────────────────────────────────────────
  stock: {
    all: () => ['stock'] as const,
    lists: (filters?: { rawMaterialId?: string; storageLocationId?: string; batchNumber?: string }) =>
      ['stock', 'list', filters] as const,
    detail: (id: string) => ['stock', 'detail', id] as const,
    summary: () => ['stock', 'summary'] as const,
  },

  // ── Production Areas ───────────────────────────────────
  productionAreas: {
    all: () => ['production-areas'] as const,
    lists: (filters?: { includeInactive?: boolean }) =>
      ['production-areas', 'list', filters] as const,
    detail: (id: string) => ['production-areas', 'detail', id] as const,
  },

  // ── Material Issues ────────────────────────────────────
  materialIssues: {
    all: () => ['material-issues'] as const,
    lists: (filters?: { rawMaterialId?: string; productionAreaId?: string; status?: string }) =>
      ['material-issues', 'list', filters] as const,
    detail: (id: string) => ['material-issues', 'detail', id] as const,
  },

  // ── Stock Takes ────────────────────────────────────────
  stockTakes: {
    all: () => ['stock-takes'] as const,
    lists: (filters?: { status?: string }) =>
      ['stock-takes', 'list', filters] as const,
    detail: (id: string) => ['stock-takes', 'detail', id] as const,
  },

  // ── Dashboard ──────────────────────────────────────────
  dashboard: {
    overview: () => ['dashboard', 'overview'] as const,
  },

  // ── Reconciliation ─────────────────────────────────────
  reconciliation: {
    report: (startDate: string, endDate: string) =>
      ['reconciliation', 'report', { startDate, endDate }] as const,
    movements: (filters?: { movementType?: string; startDate?: string; endDate?: string; limit?: number }) =>
      ['reconciliation', 'movements', filters] as const,
  },
} as const;
