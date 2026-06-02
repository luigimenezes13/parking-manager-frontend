import type { ParkingLotGateway } from '@/infra/gateways/parking-lot-gateway';
import type { ParkingLotMap, ParkingLotMapFloor } from '@/domain/parking-lot-map';
import { apiGet } from '@/infra/http/api-client';

interface ApiOccupancy {
  free: number;
  occupied: number;
  reserved: number;
  total: number;
}

interface ApiParkingLotMap {
  parkingLot: ParkingLotMap['parkingLot'];
  occupancy: ApiOccupancy;
  floors: ParkingLotMapFloor[];
}

export class HttpParkingLotGateway implements ParkingLotGateway {
  async getMap(parkingLotId: string): Promise<ParkingLotMap> {
    const response = await apiGet<ApiParkingLotMap>(`/parking-lots/${parkingLotId}/map`);
    return {
      parkingLot: response.parkingLot,
      occupancy: {
        totalSpots: response.occupancy.total,
        occupiedSpots: response.occupancy.occupied,
        reservedSpots: response.occupancy.reserved,
        availableSpots: response.occupancy.free,
      },
      floors: response.floors,
    };
  }
}
