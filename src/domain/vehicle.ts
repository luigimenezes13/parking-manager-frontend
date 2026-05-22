export interface Vehicle {
  id: string;
  driverId: string | null;
  parkingLotId: string;
  licensePlate: string;
  brand: string | null;
  model: string | null;
  color: string | null;
  deactivatedAt: string | null;
}
