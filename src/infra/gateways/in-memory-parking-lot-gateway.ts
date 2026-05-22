import type { ParkingLotGateway } from '@/infra/gateways/parking-lot-gateway';
import type {
  ParkingLotMap,
  ParkingLotMapActiveSession,
  ParkingLotMapFloor,
  ParkingLotMapSpot,
} from '@/domain/parking-lot-map';
import type { OccupancySummary } from '@/domain/parking-lot';
import type { SpotStatus } from '@/domain/parking-spot';
import {
  randomDriver,
  randomPlate,
  randomUuid,
  randomVehicleColor,
  randomVehicleModel,
} from '@/lib/mock-data';

interface SnapshotSpotState {
  status: SpotStatus;
  session: ParkingLotMapActiveSession | null;
}

const FLOORS = 1;
const ROWS_PER_FLOOR = 4;
const COLUMNS_PER_ROW = 12;
const SECTION_LABELS = ['A', 'B', 'C', 'D'] as const;
const INITIAL_OCCUPANCY_RATIO = 0.55;
const CHURN_RATE_PER_TICK = 0.06;

export class InMemoryParkingLotGateway implements ParkingLotGateway {
  private readonly spotStates = new Map<string, SnapshotSpotState>();
  private readonly spotIds = new Map<string, string>();
  private initialized = false;

  constructor(_lotId: string) {
    // lotId currently unused; reserved for future per-lot snapshots
  }

  async getMap(parkingLotId: string): Promise<ParkingLotMap> {
    this.ensureInitialized();
    if (this.initialized) this.tickChurn();

    const floors = this.buildFloors();
    const occupancy = this.computeOccupancy(floors);

    return Promise.resolve({
      parkingLot: {
        id: parkingLotId,
        name: 'V4 Company — Sede',
        address: 'Av. Paulista, 1000 — Bela Vista, São Paulo - SP',
        totalCapacity: FLOORS * ROWS_PER_FLOOR * COLUMNS_PER_ROW,
      },
      occupancy,
      floors,
    });
  }

  private ensureInitialized(): void {
    if (this.initialized) return;
    for (let floor = 1; floor <= FLOORS; floor++) {
      for (let row = 1; row <= ROWS_PER_FLOOR; row++) {
        for (let column = 1; column <= COLUMNS_PER_ROW; column++) {
          const code = this.spotCode(row, column);
          this.spotIds.set(code, randomUuid());
          const occupied = Math.random() < INITIAL_OCCUPANCY_RATIO;
          this.spotStates.set(code, {
            status: occupied ? 'OCCUPIED' : 'FREE',
            session: occupied ? this.buildSession() : null,
          });
        }
      }
    }
    this.initialized = true;
  }

  private tickChurn(): void {
    for (const [code, state] of this.spotStates) {
      if (Math.random() >= CHURN_RATE_PER_TICK) continue;
      if (state.status === 'OCCUPIED') {
        this.spotStates.set(code, { status: 'FREE', session: null });
      } else if (state.status === 'FREE') {
        this.spotStates.set(code, { status: 'OCCUPIED', session: this.buildSession() });
      }
    }
  }

  private buildFloors(): ParkingLotMapFloor[] {
    const floors: ParkingLotMapFloor[] = [];
    for (let floor = 1; floor <= FLOORS; floor++) {
      const spots: ParkingLotMapSpot[] = [];
      for (let row = 1; row <= ROWS_PER_FLOOR; row++) {
        for (let column = 1; column <= COLUMNS_PER_ROW; column++) {
          const code = this.spotCode(row, column);
          const state = this.spotStates.get(code)!;
          spots.push({
            id: this.spotIds.get(code)!,
            code,
            row,
            column,
            isCovered: row <= 2,
            spotType: column === 1 ? 'ACCESSIBLE' : column === COLUMNS_PER_ROW ? 'ELECTRIC' : 'REGULAR',
            status: state.status,
            activeSession: state.status === 'OCCUPIED' ? state.session : null,
          });
        }
      }
      floors.push({
        floor,
        grid: { rows: ROWS_PER_FLOOR, columns: COLUMNS_PER_ROW },
        spots,
      });
    }
    return floors;
  }

  private buildSession(): ParkingLotMapActiveSession {
    const minutesAgo = Math.floor(Math.random() * 240) + 5;
    const entryDate = new Date(Date.now() - minutesAgo * 60_000);
    return {
      sessionId: randomUuid(),
      vehicleId: randomUuid(),
      vehicleLicensePlate: randomPlate(),
      vehicleModel: randomVehicleModel(),
      vehicleColor: randomVehicleColor(),
      entryAt: entryDate.toISOString(),
      durationMinutes: minutesAgo,
    };
  }

  private computeOccupancy(floors: ParkingLotMapFloor[]): OccupancySummary {
    const spots = floors.flatMap((f) => f.spots);
    const occupied = spots.filter((s) => s.status === 'OCCUPIED').length;
    const reserved = spots.filter((s) => s.status === 'RESERVED').length;
    const total = spots.length;
    return {
      totalSpots: total,
      occupiedSpots: occupied,
      reservedSpots: reserved,
      availableSpots: total - occupied - reserved,
    };
  }

  private spotCode(row: number, column: number): string {
    const section = SECTION_LABELS[(row - 1) % SECTION_LABELS.length]!;
    return `${section}${String(column).padStart(2, '0')}`;
  }

  driverNameForSession(_sessionId: string): string {
    return randomDriver();
  }
}
