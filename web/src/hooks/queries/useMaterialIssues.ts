import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { materialIssuesService } from '../../services';

// ── Queries ──────────────────────────────────────────────

export function useMaterialIssues(filters?: { rawMaterialId?: string; productionAreaId?: string; status?: string }) {
  return useQuery({
    queryKey: queryKeys.materialIssues.lists(filters),
    queryFn: () => materialIssuesService.getAll(filters),
  });
}

export function useMaterialIssue(id: string) {
  return useQuery({
    queryKey: queryKeys.materialIssues.detail(id),
    queryFn: () => materialIssuesService.getOne(id),
    enabled: !!id,
  });
}

// ── Mutations ────────────────────────────────────────────

export function useCreateMaterialIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { quantity: number; rawMaterialId: string; productionAreaId: string; notes?: string }) =>
      materialIssuesService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.materialIssues.all() });
      qc.invalidateQueries({ queryKey: queryKeys.stock.all() });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.overview() });
    },
  });
}

export function useUpdateMaterialIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { statusId?: string; notes?: string } }) =>
      materialIssuesService.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.materialIssues.all() });
      qc.invalidateQueries({ queryKey: queryKeys.materialIssues.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.stock.all() });
    },
  });
}
