import { useMemo, useState } from 'react';
import { Car, Circle } from 'lucide-react';

import type { ParkingLotMapFloor, ParkingLotMapSpot } from '@/domain/parking-lot-map';
import { sectionLabel } from '@/lib/search';
import { formatTime } from '@/lib/date';
import { cn } from '@/ui/utils';

interface MobileParkingGridProps {
  floor: ParkingLotMapFloor;
  selectedSpotId: string | null;
  highlightCodes?: ReadonlySet<string>;
  onSelectSpot: (spot: ParkingLotMapSpot, anchor: HTMLElement | SVGElement) => void;
}

const SECTIONS = ['A', 'B', 'C', 'D'];

export function MobileParkingGrid({
  floor,
  selectedSpotId,
  highlightCodes,
  onSelectSpot,
}: MobileParkingGridProps) {
  const [section, setSection] = useState<'all' | (typeof SECTIONS)[number]>('all');

  const filteredSpots = useMemo(() => {
    if (section === 'all') return floor.spots;
    return floor.spots.filter((spot) => sectionLabel(spot.row) === section);
  }, [floor.spots, section]);

  return (
    <div className="flex flex-col gap-3">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <SectionPill
          active={section === 'all'}
          label="Todas"
          count={floor.spots.length}
          onClick={() => setSection('all')}
        />
        {SECTIONS.map((label) => {
          const count = floor.spots.filter((s) => sectionLabel(s.row) === label).length;
          if (count === 0) return null;
          return (
            <SectionPill
              key={label}
              active={section === label}
              label={`Seção ${label}`}
              count={count}
              onClick={() => setSection(label)}
            />
          );
        })}
      </div>

      <ul className="flex flex-col gap-2">
        {filteredSpots.map((spot) => (
          <li key={spot.id}>
            <SpotRow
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

function SectionPill({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors active:scale-95',
        active
          ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-brand'
          : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-secondary)]',
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          'rounded-full px-1.5 py-0 text-[10px] font-semibold',
          active ? 'bg-white/20 text-white' : 'bg-[var(--color-surface-tertiary)] text-[var(--color-text-tertiary)]',
        )}
      >
        {count}
      </span>
    </button>
  );
}

function SpotRow({
  spot,
  selected,
  highlighted,
  onSelect,
}: {
  spot: ParkingLotMapSpot;
  selected: boolean;
  highlighted: boolean;
  onSelect: (anchor: HTMLElement) => void;
}) {
  const occupied = spot.status === 'OCCUPIED';
  const reserved = spot.status === 'RESERVED';
  const borderColor = occupied
    ? 'border-l-[var(--color-status-occupied)]'
    : reserved
      ? 'border-l-[var(--color-status-reserved)]'
      : 'border-l-[var(--color-status-available)]';

  return (
    <button
      type="button"
      onClick={(event) => onSelect(event.currentTarget)}
      aria-pressed={selected}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg border border-[var(--color-border)] bg-white px-3 py-3 text-left transition-all active:scale-[0.99] hover:shadow-sm',
        'border-l-4',
        borderColor,
        selected && 'ring-2 ring-[var(--color-primary)]/30',
        highlighted && 'shadow-md',
      )}
    >
      <div
        className={cn(
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-md font-bold',
          occupied
            ? 'bg-[var(--color-status-occupied-soft)] text-[var(--color-status-occupied)]'
            : reserved
              ? 'bg-[var(--color-status-reserved-soft)] text-[var(--color-status-reserved)]'
              : 'bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]',
        )}
      >
        {spot.code}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[var(--color-text-primary)]">
            {occupied
              ? spot.activeSession?.vehicleLicensePlate ?? 'Veículo'
              : reserved
                ? 'Reservada'
                : 'Disponível'}
          </span>
          <StatusDot status={spot.status} />
        </div>
        <span className="truncate text-xs text-[var(--color-text-tertiary)]">
          {occupied
            ? `${spot.activeSession?.driverName ?? 'Sem motorista'} • desde ${
                spot.activeSession ? formatTime(spot.activeSession.entryAt) : '--'
              }`
            : `Tipo ${humanizeType(spot.spotType)}${spot.isCovered ? ' • Coberta' : ''}`}
        </span>
      </div>
      {occupied ? (
        <Car className="h-4 w-4 text-[var(--color-text-tertiary)]" />
      ) : (
        <Circle className="h-4 w-4 text-[var(--color-text-quaternary)]" />
      )}
    </button>
  );
}

function StatusDot({ status }: { status: ParkingLotMapSpot['status'] }) {
  const color =
    status === 'OCCUPIED'
      ? 'bg-[var(--color-status-occupied)]'
      : status === 'RESERVED'
        ? 'bg-[var(--color-status-reserved)]'
        : 'bg-[var(--color-status-available)]';
  return <span className={cn('h-1.5 w-1.5 rounded-full', color)} />;
}

function humanizeType(type: ParkingLotMapSpot['spotType']): string {
  switch (type) {
    case 'ACCESSIBLE': return 'PCD';
    case 'ELECTRIC': return 'Elétrico';
    case 'MOTORCYCLE': return 'Moto';
    case 'COMPACT': return 'Compacta';
    case 'LARGE': return 'Grande';
    case 'REGULAR':
    default: return 'Regular';
  }
}
