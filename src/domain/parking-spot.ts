export type SpotStatus = 'FREE' | 'OCCUPIED' | 'RESERVED';
export type SpotType =
  | 'REGULAR'
  | 'COMPACT'
  | 'LARGE'
  | 'MOTORCYCLE'
  | 'ACCESSIBLE'
  | 'ELECTRIC';

export interface ParkingSpot {
  id: string;
  parkingLotId: string;
  code: string;
  floor: number;
  row: number;
  column: number;
  isCovered: boolean;
  spotType: SpotType;
  status: SpotStatus;
  deactivatedAt: string | null;
}
