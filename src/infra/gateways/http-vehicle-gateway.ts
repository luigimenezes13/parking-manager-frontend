import type { Vehicle } from '@/domain/vehicle';
import type {
  AssignVehicleOwnerInput,
  UpdateVehicleAppearanceInput,
  VehicleGateway,
} from '@/infra/gateways/vehicle-gateway';
import { apiGet, apiPatch } from '@/infra/http/api-client';

export class HttpVehicleGateway implements VehicleGateway {
  listByParkingLot(parkingLotId: string): Promise<Vehicle[]> {
    return apiGet<Vehicle[]>(`/parking-lots/${parkingLotId}/vehicles`);
  }

  assignOwner(input: AssignVehicleOwnerInput): Promise<Vehicle> {
    return apiPatch<Vehicle>(`/vehicles/${input.vehicleId}/owner`, {
      newDriverId: input.driverId,
    });
  }

  updateAppearance(input: UpdateVehicleAppearanceInput): Promise<Vehicle> {
    return apiPatch<Vehicle>(`/vehicles/${input.vehicleId}/appearance`, {
      brand: input.brand,
      model: input.model,
      color: input.color,
    });
  }
}
