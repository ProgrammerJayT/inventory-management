import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../lib/query-keys';
import { dashboardService } from '../../services';

export function useDashboardOverview() {
  return useQuery({
    queryKey: queryKeys.dashboard.overview(),
    queryFn: () => dashboardService.getOverview(),
    refetchInterval: 1000 * 60 * 2, // auto-refresh every 2 minutes
  });
}
