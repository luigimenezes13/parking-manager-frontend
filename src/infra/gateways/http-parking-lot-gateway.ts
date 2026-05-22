import type { ParkingLotGateway } from '@/infra/gateways/parking-lot-gateway';
import type { ParkingLotMap } from '@/domain/parking-lot-map';
import { apiGet } from '@/infra/http/api-client';

export class HttpParkingLotGateway implements ParkingLotGateway {
  async getMap(parkingLotId: string): Promise<ParkingLotMap> {
    return apiGet<ParkingLotMap>(`/parking-lots/${parkingLotId}/map`);
  }
}
