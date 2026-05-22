import type {
  ActivityDaySummary,
  ActivityEvent,
  ActivityFilters,
  ActivityListResult,
  ActivityPagination,
} from '@/domain/activity';

export interface ActivityGateway {
  listEvents(
    parkingLotId: string,
    filters: ActivityFilters,
    pagination: ActivityPagination,
  ): Promise<ActivityListResult>;
  getDaySummary(parkingLotId: string, date: string): Promise<ActivityDaySummary>;
  subscribeStream(
    parkingLotId: string,
    onEvent: (event: ActivityEvent) => void,
    onError?: (error: Event) => void,
  ): () => void;
}
