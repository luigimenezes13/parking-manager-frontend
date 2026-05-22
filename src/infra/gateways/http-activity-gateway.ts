import type {
  ActivityDaySummary,
  ActivityEvent,
  ActivityFilters,
  ActivityListResult,
  ActivityPagination,
} from '@/domain/activity';
import type { ActivityGateway } from '@/infra/gateways/activity-gateway';
import { API_BASE_URL, apiGet, buildQueryString } from '@/infra/http/api-client';

export class HttpActivityGateway implements ActivityGateway {
  listEvents(
    parkingLotId: string,
    filters: ActivityFilters,
    pagination: ActivityPagination,
  ): Promise<ActivityListResult> {
    const qs = buildQueryString({
      from: filters.from,
      to: filters.to,
      type: filters.types,
      plate: filters.plate,
      spotId: filters.spotId,
      vehicleId: filters.vehicleId,
      page: pagination.page,
      pageSize: pagination.pageSize,
    });
    return apiGet<ActivityListResult>(`/parking-lots/${parkingLotId}/activity-events${qs}`);
  }

  getDaySummary(parkingLotId: string, date: string): Promise<ActivityDaySummary> {
    return apiGet<ActivityDaySummary>(
      `/parking-lots/${parkingLotId}/activity-summary?date=${date}`,
    );
  }

  subscribeStream(
    parkingLotId: string,
    onEvent: (event: ActivityEvent) => void,
    onError?: (error: Event) => void,
  ): () => void {
    const url = `${API_BASE_URL}/parking-lots/${parkingLotId}/activity-stream`;
    const source = new EventSource(url);

    const messageListener = (raw: MessageEvent<string>): void => {
      try {
        const parsed = JSON.parse(raw.data) as ActivityEvent;
        onEvent(parsed);
      } catch (error) {
        console.error('activity-stream: failed to parse event', error);
      }
    };

    source.addEventListener('activity', messageListener as EventListener);
    if (onError) {
      source.addEventListener('error', onError);
    }

    return () => {
      source.removeEventListener('activity', messageListener as EventListener);
      if (onError) {
        source.removeEventListener('error', onError);
      }
      source.close();
    };
  }
}
