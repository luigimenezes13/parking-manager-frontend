import { useQuery } from '@tanstack/react-query';

import { useGateways } from '@/infra/di/gateways-provider';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useDaySummary() {
  const { activity, defaultParkingLotId } = useGateways();
  const date = today();

  return useQuery({
    queryKey: ['activity-summary', defaultParkingLotId, date],
    queryFn: () => activity.getDaySummary(defaultParkingLotId, date),
    refetchInterval: 10_000,
  });
}
