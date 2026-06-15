import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { productionAreasService } from '../../services';
import type { ProductionArea } from '../../types';

// ── Queries ──────────────────────────────────────────────

export function useProductionAreas(includeInactive = false) {
  return useQuery({
    queryKey: queryKeys.productionAreas.lists({ includeInactive }),
    queryFn: () => productionAreasService.getAll(includeInactive),
  });
}

export function useProductionArea(id: string) {
  return useQuery({
    queryKey: queryKeys.productionAreas.detail(id),
    queryFn: () => productionAreasService.getOne(id),
    enabled: !!id,
  });
}

// ── Mutations ────────────────────────────────────────────

export function useCreateProductionArea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<ProductionArea>) => productionAreasService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.productionAreas.all() });
    },
  });
}

export function useUpdateProductionArea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductionArea> }) =>
      productionAreasService.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.productionAreas.all() });
      qc.invalidateQueries({ queryKey: queryKeys.productionAreas.detail(id) });
    },
  });
}

export function useDeleteProductionArea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productionAreasService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.productionAreas.all() });
    },
  });
}
