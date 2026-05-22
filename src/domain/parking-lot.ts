export interface ParkingLot {
  id: string;
  name: string;
  address: string;
  totalCapacity: number;
  deactivatedAt: string | null;
}

export interface OccupancySummary {
  totalSpots: number;
  occupiedSpots: number;
  reservedSpots: number;
  availableSpots: number;
}
