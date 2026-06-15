import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import api from '../../services/api';

interface StockTake {
  id: string;
  name: string;
  statusId: string;
  notes?: string;
  startedAt: string;
  completedAt?: string;
  conductedBy?: { id: string; firstName: string; lastName: string };
  _count?: { stockTakeItems: number };
}

// ── Queries ──────────────────────────────────────────────

export function useStockTakes(status?: string) {
  return useQuery({
    queryKey: queryKeys.stockTakes.lists({ status }),
    queryFn: () =>
      api.get<StockTake[]>('/stock-takes', { params: status ? { status } : undefined }).then((r) => r.data),
  });
}

export function useStockTake(id: string) {
  return useQuery({
    queryKey: queryKeys.stockTakes.detail(id),
    queryFn: () => api.get<StockTake>(`/stock-takes/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

// ── Mutations ────────────────────────────────────────────

export function useCancelStockTake() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`/stock-takes/${id}/cancel`).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stockTakes.all() });
    },
  });
}
