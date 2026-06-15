import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { stockService } from '../../services';
import type { StockItem } from '../../types';

// ── Queries ──────────────────────────────────────────────

export function useStockItems(filters?: { rawMaterialId?: string; storageLocationId?: string; batchNumber?: string }) {
  return useQuery({
    queryKey: queryKeys.stock.lists(filters),
    queryFn: () => stockService.getAll(filters),
  });
}

export function useStockItem(id: string) {
  return useQuery({
    queryKey: queryKeys.stock.detail(id),
    queryFn: () => stockService.getOne(id),
    enabled: !!id,
  });
}

export function useStockSummary() {
  return useQuery({
    queryKey: queryKeys.stock.summary(),
    queryFn: () => stockService.getSummary(),
  });
}

// ── Mutations ────────────────────────────────────────────

export function useReceiveStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { quantity: number; batchNumber?: string; expiryDate?: string; rawMaterialId: string; storageLocationId: string }) =>
      stockService.receive(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stock.all() });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.overview() });
    },
  });
}

export function useUpdateStockItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<StockItem> }) =>
      stockService.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.stock.all() });
      qc.invalidateQueries({ queryKey: queryKeys.stock.detail(id) });
    },
  });
}
