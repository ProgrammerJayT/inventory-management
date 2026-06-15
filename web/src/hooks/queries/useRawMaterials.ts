import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { rawMaterialsService } from '../../services';
import type { RawMaterial } from '../../types';

// ── Queries ──────────────────────────────────────────────

export function useRawMaterials(filters?: { type?: string; supplierId?: string; search?: string }) {
  return useQuery({
    queryKey: queryKeys.rawMaterials.lists(filters),
    queryFn: () => rawMaterialsService.getAll(filters),
  });
}

export function useRawMaterial(id: string) {
  return useQuery({
    queryKey: queryKeys.rawMaterials.detail(id),
    queryFn: () => rawMaterialsService.getOne(id),
    enabled: !!id,
  });
}

export function useLowStockMaterials() {
  return useQuery({
    queryKey: queryKeys.rawMaterials.lowStock(),
    queryFn: () => rawMaterialsService.getLowStock(),
  });
}

// ── Mutations ────────────────────────────────────────────

export function useCreateRawMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<RawMaterial>) => rawMaterialsService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.rawMaterials.all() });
    },
  });
}

export function useUpdateRawMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<RawMaterial> }) =>
      rawMaterialsService.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.rawMaterials.all() });
      qc.invalidateQueries({ queryKey: queryKeys.rawMaterials.detail(id) });
    },
  });
}

export function useDeleteRawMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rawMaterialsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.rawMaterials.all() });
    },
  });
}
