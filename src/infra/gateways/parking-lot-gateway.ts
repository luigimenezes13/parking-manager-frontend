import type { ParkingLotMap } from '@/domain/parking-lot-map';

export interface ParkingLotGateway {
  getMap(parkingLotId: string): Promise<ParkingLotMap>;
}
