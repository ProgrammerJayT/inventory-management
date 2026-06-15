import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { storageLocationsService } from '../../services';
import type { StorageLocation } from '../../types';

// ── Queries ──────────────────────────────────────────────

export function useStorageLocations(includeInactive = false) {
  return useQuery({
    queryKey: queryKeys.storageLocations.lists({ includeInactive }),
    queryFn: () => storageLocationsService.getAll(includeInactive),
  });
}

export function useStorageLocation(id: string) {
  return useQuery({
    queryKey: queryKeys.storageLocations.detail(id),
    queryFn: () => storageLocationsService.getOne(id),
    enabled: !!id,
  });
}

// ── Mutations ────────────────────────────────────────────

export function useCreateStorageLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<StorageLocation>) => storageLocationsService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.storageLocations.all() });
    },
  });
}

export function useUpdateStorageLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<StorageLocation> }) =>
      storageLocationsService.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.storageLocations.all() });
      qc.invalidateQueries({ queryKey: queryKeys.storageLocations.detail(id) });
    },
  });
}

export function useDeleteStorageLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storageLocationsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.storageLocations.all() });
    },
  });
}
