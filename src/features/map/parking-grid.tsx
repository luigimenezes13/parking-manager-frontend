import { Accessibility, Car, ParkingCircle, Zap } from 'lucide-react';

import type { ParkingLotMapFloor, ParkingLotMapSpot } from '@/domain/parking-lot-map';
import { cn } from '@/ui/utils';

interface ParkingGridProps {
  floor: ParkingLotMapFloor;
  selectedSpotId: string | null;
  highlightCodes?: ReadonlySet<string>;
  onSelectSpot: (spot: ParkingLotMapSpot, anchor: HTMLElement | SVGElement) => void;
}

export function ParkingGrid({ floor, selectedSpotId, highlightCodes, onSelectSpot }: ParkingGridProps) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-white p-4">
      <ul
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${floor.grid.columns}, minmax(0, 1fr))` }}
      >
        {floor.spots.map((spot) => (
          <li key={spot.id}>
            <SpotCell
              spot={spot}
              selected={selectedSpotId === spot.id}
              highlighted={highlightCodes?.has(spot.code) ?? false}
              onSelect={(anchor) => onSelectSpot(spot, anchor)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

interface SpotCellProps {
  spot: ParkingLotMapSpot;
  selected: boolean;
  highlighted: boolean;
  onSelect: (anchor: HTMLElement) => void;
}

function SpotCell({ spot, selected, highlighted, onSelect }: SpotCellProps) {
  const occupied = spot.status === 'OCCUPIED';
  const reserved = spot.status === 'RESERVED';
  return (
    <button
      type="button"
      onClick={(event) => onSelect(event.currentTarget)}
      className={cn(
        'group flex aspect-[3/4] w-full flex-col items-center justify-between rounded-lg border px-1 py-2 text-xs font-medium transition-all active:scale-[0.97]',
        occupied
          ? 'border-[var(--color-status-occupied)]/40 bg-[var(--color-status-occupied-soft)] text-[var(--color-status-occupied)]'
          : reserved
            ? 'border-[var(--color-status-reserved)]/40 bg-[var(--color-status-reserved-soft)] text-[var(--color-status-reserved)]'
            : 'border-[var(--color-status-available)]/40 bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]',
        selected && 'ring-2 ring-offset-1',
        highlighted && 'shadow-md',
      )}
      aria-pressed={selected}
    >
      <span className="font-semibold tracking-tight">{spot.code}</span>
      <SpotIcon type={spot.spotType} occupied={occupied} />
      <span className="text-[10px] uppercase tracking-wider opacity-70">
        {occupied ? 'Ocupada' : reserved ? 'Reservada' : 'Livre'}
      </span>
    </button>
  );
}

function SpotIcon({ type, occupied }: { type: ParkingLotMapSpot['spotType']; occupied: boolean }) {
  if (type === 'ELECTRIC') return <Zap className="h-4 w-4" />;
  if (type === 'ACCESSIBLE') return <Accessibility className="h-4 w-4" />;
  if (occupied) return <Car className="h-4 w-4" />;
  return <ParkingCircle className="h-4 w-4" />;
}
