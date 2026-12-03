import type { ParkingSessionGateway } from '@/infra/gateways/parking-session-gateway';
import { apiPost } from '@/infra/http/api-client';

export class HttpParkingSessionGateway implements ParkingSessionGateway {
  async forceFinish(sessionId: string): Promise<void> {
    await apiPost(`/parking-sessions/${sessionId}/force-finish`, {});
  }

  async forcePlate(sessionId: string, plate: string): Promise<void> {
    await apiPost(`/parking-sessions/${sessionId}/force-plate`, { plate });
  }

  async forceOccupy(spotId: string, plate: string): Promise<void> {
    await apiPost(`/parking-spots/${spotId}/force-occupy`, { plate });
  }
}
