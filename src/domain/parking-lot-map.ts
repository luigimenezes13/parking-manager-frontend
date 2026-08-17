import type { OccupancySummary, ParkingLot } from '@/domain/parking-lot';
import type { SpotStatus, SpotType } from '@/domain/parking-spot';

export interface ParkingLotMapActiveSession {
  sessionId: string;
  vehicleId: string | null;
  vehicleLicensePlate: string | null;
  vehicleModel: string | null;
  vehicleColor: string | null;
  driverId: string | null;
  driverName: string | null;
  driverEmail: string | null;
  driverPhone: string | null;
  entryAt: string;
  durationMinutes: number;
}

export interface ParkingLotMapSpot {
  id: string;
  code: string;
  row: number;
  column: number;
  isCovered: boolean;
  spotType: SpotType;
  status: SpotStatus;
  activeSession: ParkingLotMapActiveSession | null;
}

export interface ParkingLotMapFloor {
  floor: number;
  grid: { rows: number; columns: number };
  spots: ParkingLotMapSpot[];
}

export interface ParkingLotMap {
  parkingLot: Pick<ParkingLot, 'id' | 'name' | 'address' | 'totalCapacity'>;
  occupancy: OccupancySummary;
  floors: ParkingLotMapFloor[];
}
