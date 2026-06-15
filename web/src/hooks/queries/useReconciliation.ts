import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { reconciliationService } from '../../services';

export function useReconciliationReport(startDate: string, endDate: string) {
  return useQuery({
    queryKey: queryKeys.reconciliation.report(startDate, endDate),
    queryFn: () => reconciliationService.getReport(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}

export function useMovementHistory(filters?: { movementType?: string; startDate?: string; endDate?: string; limit?: number }) {
  return useQuery({
    queryKey: queryKeys.reconciliation.movements(filters),
    queryFn: () => reconciliationService.getMovements(filters),
  });
}
