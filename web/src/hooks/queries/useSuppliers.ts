import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { suppliersService } from '../../services';
import type { Supplier } from '../../types';

// ── Queries ──────────────────────────────────────────────

export function useSuppliers(includeInactive = false) {
  return useQuery({
    queryKey: queryKeys.suppliers.lists({ includeInactive }),
    queryFn: () => suppliersService.getAll(includeInactive),
  });
}

export function useSupplier(id: string) {
  return useQuery({
    queryKey: queryKeys.suppliers.detail(id),
    queryFn: () => suppliersService.getOne(id),
    enabled: !!id,
  });
}

// ── Mutations ────────────────────────────────────────────

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Supplier>) => suppliersService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.suppliers.all() });
    },
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Supplier> }) =>
      suppliersService.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.suppliers.all() });
      qc.invalidateQueries({ queryKey: queryKeys.suppliers.detail(id) });
    },
  });
}

export function useDeleteSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suppliersService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.suppliers.all() });
    },
  });
}
