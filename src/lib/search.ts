import type { ParkingLotMapSpot } from '@/domain/parking-lot-map';

export function filterSpots(spots: ParkingLotMapSpot[], term: string): ParkingLotMapSpot[] {
  const normalized = term.trim().toLowerCase();
  if (normalized.length === 0) return spots;
  return spots.filter((spot) => {
    if (spot.code.toLowerCase().includes(normalized)) return true;
    const plate = spot.activeSession?.vehicleLicensePlate?.toLowerCase() ?? '';
    if (plate.includes(normalized)) return true;
    return false;
  });
}

export function sectionLabel(row: number): string {
  if (row <= 1) return 'A';
  if (row <= 2) return 'B';
  if (row <= 3) return 'C';
  return 'D';
}
