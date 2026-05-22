import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  ActivityEvent,
  ActivityFilters,
  ActivityListResult,
  ActivityPagination,
} from '@/domain/activity';
import { useGateways } from '@/infra/di/gateways-provider';

export function useActivityEvents(filters: ActivityFilters, pagination: ActivityPagination) {
  const { activity, defaultParkingLotId } = useGateways();
  return useQuery<ActivityListResult>({
    queryKey: ['activity-events', defaultParkingLotId, filters, pagination],
    queryFn: () => activity.listEvents(defaultParkingLotId, filters, pagination),
    placeholderData: keepPreviousData,
    staleTime: 2_000,
  });
}

export function useDaySummary(date: string) {
  const { activity, defaultParkingLotId } = useGateways();
  return useQuery({
    queryKey: ['activity-summary', defaultParkingLotId, date],
    queryFn: () => activity.getDaySummary(defaultParkingLotId, date),
    refetchInterval: 30_000,
  });
}

export function useActivityStream(): ActivityEvent[] {
  const { activity, defaultParkingLotId } = useGateways();
  const queryClient = useQueryClient();
  const [feed, setFeed] = useState<ActivityEvent[]>([]);

  useEffect(() => {
    const unsubscribe = activity.subscribeStream(defaultParkingLotId, (event) => {
      setFeed((prev) => [event, ...prev].slice(0, 5));
      void queryClient.invalidateQueries({
        queryKey: ['activity-events', defaultParkingLotId],
        exact: false,
      });
      void queryClient.invalidateQueries({
        queryKey: ['activity-summary', defaultParkingLotId],
        exact: false,
      });
      void queryClient.invalidateQueries({
        queryKey: ['cameras', defaultParkingLotId],
        exact: false,
      });
    });
    return unsubscribe;
  }, [activity, defaultParkingLotId, queryClient]);

  return feed;
}
