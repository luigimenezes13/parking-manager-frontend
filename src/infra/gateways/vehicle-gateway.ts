import type { Vehicle } from '@/domain/vehicle';

export interface AssignVehicleOwnerInput {
  vehicleId: string;
  driverId: string;
}

export interface UpdateVehicleAppearanceInput {
  vehicleId: string;
  brand: string | null;
  model: string | null;
  color: string | null;
}

export interface VehicleGateway {
  listByParkingLot(parkingLotId: string): Promise<Vehicle[]>;
  assignOwner(input: AssignVehicleOwnerInput): Promise<Vehicle>;
  updateAppearance(input: UpdateVehicleAppearanceInput): Promise<Vehicle>;
}
