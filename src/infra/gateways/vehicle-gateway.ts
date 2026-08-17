import type { Vehicle } from '@/domain/vehicle';

export interface AssignVehicleOwnerInput {
  vehicleId: string;
  driverId: string;
}

export interface VehicleGateway {
  listByParkingLot(parkingLotId: string): Promise<Vehicle[]>;
  assignOwner(input: AssignVehicleOwnerInput): Promise<Vehicle>;
}
