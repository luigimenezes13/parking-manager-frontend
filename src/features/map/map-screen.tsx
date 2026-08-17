import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

import type { ParkingLotMapSpot } from '@/domain/parking-lot-map';
import { Badge } from '@/ui/badge';
import { Card, CardContent } from '@/ui/card';
import { Input } from '@/ui/input';
import { Skeleton } from '@/ui/skeleton';
import { ParkingFloorPlan } from '@/features/map/parking-floor-plan';
import { MobileParkingGrid } from '@/features/map/mobile-parking-grid';
import { ParkingGrid } from '@/features/map/parking-grid';
import { SpotDetailsPopover } from '@/features/map/spot-details-popover';
import { ViewModeToggle, type ViewMode } from '@/features/map/view-mode-toggle';
import { useParkingMap } from '@/features/map/hooks/use-parking-map';
import { filterSpots } from '@/lib/search';

export function MapScreen() {
  const { data, isLoading, isError } = useParkingMap();
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [selectedSpot, setSelectedSpot] = useState<ParkingLotMapSpot | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | SVGElement | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  const firstFloor = data?.floors[0];
  const highlightCodes = useMemo(() => {
    if (!firstFloor) return new Set<string>();
    if (search.trim().length === 0) return new Set<string>();
    return new Set(filterSpots(firstFloor.spots, search).map((s) => s.code));
  }, [firstFloor, search]);

  if (isLoading) return <MapSkeleton />;
  if (isError || !data || !firstFloor) return <MapError />;

  const handleSelect = (spot: ParkingLotMapSpot, spotAnchor: HTMLElement | SVGElement) => {
    setSelectedSpot(spot);
    setAnchor(spotAnchor);
    setPanelOpen(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-tertiary)]" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por vaga ou placa..."
            className="pl-9"
            aria-label="Buscar"
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <OccupancySnapshot summary={data.occupancy} />
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {viewMode === 'map' ? (
        <ParkingFloorPlan
          floor={firstFloor}
          selectedSpotId={selectedSpot?.id ?? null}
          onSelectSpot={handleSelect}
          highlightCodes={highlightCodes}
        />
      ) : (
        <>
          <div className="hidden md:block">
            <ParkingGrid
              floor={firstFloor}
              selectedSpotId={selectedSpot?.id ?? null}
              highlightCodes={highlightCodes}
              onSelectSpot={handleSelect}
            />
          </div>
          <div className="md:hidden">
            <MobileParkingGrid
              floor={firstFloor}
              selectedSpotId={selectedSpot?.id ?? null}
              highlightCodes={highlightCodes}
              onSelectSpot={handleSelect}
            />
          </div>
        </>
      )}

      <Legend />

      <SpotDetailsPopover
        spot={selectedSpot}
        anchor={anchor}
        open={panelOpen}
        onOpenChange={setPanelOpen}
      />
    </div>
  );
}

function OccupancySnapshot({ summary }: { summary: { occupiedSpots: number; totalSpots: number; availableSpots: number } }) {
  return (
    <div className="flex items-center gap-2 text-xs text-[var(--color-text-tertiary)]">
      <Badge variant="destructive">{summary.occupiedSpots} ocupadas</Badge>
      <Badge variant="success">{summary.availableSpots} livres</Badge>
    </div>
  );
}

function Legend() {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 text-xs">
        <LegendItem color="var(--color-status-available)" label="Disponível" />
        <LegendItem color="var(--color-status-occupied)" label="Ocupada" />
        <LegendItem color="var(--color-status-reserved)" label="Reservada" />
        <LegendItem color="#fbbf24" label="Vaga elétrica" />
      </CardContent>
    </Card>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

function MapSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-[420px] w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-xl" />
    </div>
  );
}

function MapError() {
  return (
    <Card>
      <CardContent className="py-12 text-center">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
          Não foi possível carregar o mapa
        </h2>
      </CardContent>
    </Card>
  );
}
