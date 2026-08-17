import { useCallback, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Camera, DoorOpen, Maximize2, Minus, MoveRight, Plus, RotateCw, Zap } from 'lucide-react';

import type { ParkingLotMapFloor, ParkingLotMapSpot } from '@/domain/parking-lot-map';
import { Button } from '@/ui/button';
import { cn } from '@/ui/utils';

interface ParkingFloorPlanProps {
  floor: ParkingLotMapFloor;
  selectedSpotId: string | null;
  onSelectSpot: (spot: ParkingLotMapSpot, anchor: HTMLElement | SVGElement) => void;
  highlightCodes?: ReadonlySet<string>;
}

const SECTION_LABELS = ['A', 'B', 'C', 'D'] as const;
const SPOT_WIDTH = 50;
const SPOT_HEIGHT = 64;
const SPOT_GAP = 6;
const ROW_GAP = 28;
const ROW_OFFSET_X = 80;
const ROW_OFFSET_Y = 80;
const CORRIDOR_AFTER_ROW = 2;
const CORRIDOR_HEIGHT = 56;

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.4;

export function ParkingFloorPlan({
  floor,
  selectedSpotId,
  onSelectSpot,
  highlightCodes,
}: ParkingFloorPlanProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const { rows } = floor.grid;
  const columns = floor.grid.columns;

  const dimensions = useMemo(() => {
    const planWidth = ROW_OFFSET_X * 2 + columns * (SPOT_WIDTH + SPOT_GAP) - SPOT_GAP;
    const rowsExtra = rows > CORRIDOR_AFTER_ROW ? CORRIDOR_HEIGHT : 0;
    const planHeight =
      ROW_OFFSET_Y * 2 + rows * (SPOT_HEIGHT + ROW_GAP) - ROW_GAP + rowsExtra;
    return { width: planWidth, height: planHeight };
  }, [columns, rows]);

  const spotsByRow = useMemo(() => {
    const grouped = new Map<number, ParkingLotMapSpot[]>();
    for (const spot of floor.spots) {
      const list = grouped.get(spot.row) ?? [];
      list.push(spot);
      grouped.set(spot.row, list);
    }
    return grouped;
  }, [floor.spots]);

  const handleZoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.2).toFixed(2)));
  const handleZoomOut = () => setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.2).toFixed(2)));
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    dragRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }, [pan.x, pan.y]);

  const handlePointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current === null) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    setPan({ x: dragRef.current.panX + dx, y: dragRef.current.panY + dy });
  }, []);

  const handlePointerUp = useCallback((event: PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    try {
      (event.target as HTMLElement).releasePointerCapture(event.pointerId);
    } catch {
      /* noop */
    }
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-white">
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <Button variant="outline" size="icon" onClick={handleZoomIn} aria-label="Aumentar zoom">
          <Plus className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={handleZoomOut} aria-label="Diminuir zoom">
          <Minus className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={handleReset} aria-label="Redefinir">
          <RotateCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="absolute bottom-3 right-3 z-10 rounded-md bg-white/90 px-2 py-1 text-[11px] font-medium text-[var(--color-text-tertiary)] shadow-sm backdrop-blur">
        <Maximize2 className="mr-1 inline h-3 w-3" />
        {Math.round(zoom * 100)}%
      </div>

      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="h-[420px] cursor-grab touch-none select-none active:cursor-grabbing"
        style={{ touchAction: 'none' }}
      >
        <svg
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="floor-bg" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#eef2f7" />
            </linearGradient>
            <pattern id="floor-dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.8" fill="#cbd5e1" opacity="0.55" />
            </pattern>
          </defs>

          <rect
            x="8"
            y="8"
            width={dimensions.width - 16}
            height={dimensions.height - 16}
            rx="14"
            fill="url(#floor-bg)"
            stroke="#e2e8f0"
          />
          <rect
            x="8"
            y="8"
            width={dimensions.width - 16}
            height={dimensions.height - 16}
            rx="14"
            fill="url(#floor-dots)"
          />

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            <EntryMarker x={24} y={ROW_OFFSET_Y - 12} />
            <ExitMarker x={dimensions.width - 90} y={ROW_OFFSET_Y - 12} />
            <CameraMarker x={dimensions.width - 60} y={dimensions.height - 50} label="Cam 01" />
            <CameraMarker x={32} y={dimensions.height - 50} label="Cam 02" />

            {Array.from({ length: rows }).map((_, rowIdx) => {
              const row = rowIdx + 1;
              const sectionLabel = SECTION_LABELS[rowIdx % SECTION_LABELS.length]!;
              const corridorOffset = row > CORRIDOR_AFTER_ROW ? CORRIDOR_HEIGHT : 0;
              const y = ROW_OFFSET_Y + (row - 1) * (SPOT_HEIGHT + ROW_GAP) + corridorOffset;
              const spots = spotsByRow.get(row) ?? [];
              const rowWidth = columns * (SPOT_WIDTH + SPOT_GAP) - SPOT_GAP;

              return (
                <g key={row}>
                  <text
                    x={ROW_OFFSET_X - 32}
                    y={y + SPOT_HEIGHT / 2 + 5}
                    textAnchor="middle"
                    fontSize="20"
                    fontWeight="700"
                    fill="#94a3b8"
                  >
                    {sectionLabel}
                  </text>

                  <rect
                    x={ROW_OFFSET_X - 8}
                    y={y - 6}
                    width={rowWidth + 16}
                    height={SPOT_HEIGHT + 12}
                    rx="10"
                    fill="none"
                    stroke="#cbd5e1"
                    strokeDasharray="4 4"
                    strokeOpacity="0.6"
                  />

                  {spots.map((spot) => {
                    const x = ROW_OFFSET_X + (spot.column - 1) * (SPOT_WIDTH + SPOT_GAP);
                    return (
                      <SpotShape
                        key={spot.id}
                        spot={spot}
                        x={x}
                        y={y}
                        selected={selectedSpotId === spot.id}
                        highlighted={highlightCodes?.has(spot.code) ?? false}
                        onSelect={(anchor) => onSelectSpot(spot, anchor)}
                      />
                    );
                  })}
                </g>
              );
            })}

            {rows > CORRIDOR_AFTER_ROW ? (
              <CorridorMarker
                y={ROW_OFFSET_Y + CORRIDOR_AFTER_ROW * (SPOT_HEIGHT + ROW_GAP) - ROW_GAP + 8}
                width={dimensions.width - ROW_OFFSET_X * 2 + 16}
                x={ROW_OFFSET_X - 8}
              />
            ) : null}
          </g>
        </svg>
      </div>
    </div>
  );
}

interface SpotShapeProps {
  spot: ParkingLotMapSpot;
  x: number;
  y: number;
  selected: boolean;
  highlighted: boolean;
  onSelect: (anchor: SVGElement) => void;
}

function SpotShape({ spot, x, y, selected, highlighted, onSelect }: SpotShapeProps) {
  const occupied = spot.status === 'OCCUPIED';
  const reserved = spot.status === 'RESERVED';
  const fill = occupied
    ? 'var(--color-status-occupied-soft)'
    : reserved
      ? 'var(--color-status-reserved-soft)'
      : 'var(--color-status-available-soft)';
  const stroke = occupied
    ? 'var(--color-status-occupied)'
    : reserved
      ? 'var(--color-status-reserved)'
      : 'var(--color-status-available)';

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(event.currentTarget);
      }}
      className={cn(
        'cursor-pointer transition-opacity',
        highlighted ? 'opacity-100' : 'opacity-95 hover:opacity-100',
      )}
    >
      <rect
        width={SPOT_WIDTH}
        height={SPOT_HEIGHT}
        rx="8"
        fill={fill}
        stroke={stroke}
        strokeOpacity={selected ? 1 : 0.55}
        strokeWidth={selected || highlighted ? 2.5 : 1.5}
      />
      <text
        x={SPOT_WIDTH / 2}
        y={14}
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={stroke}
      >
        {spot.code}
      </text>

      {occupied ? (
        <CarGlyph cx={SPOT_WIDTH / 2} cy={SPOT_HEIGHT / 2 + 6} color={stroke} />
      ) : (
        <g>
          <line
            x1={SPOT_WIDTH * 0.2}
            y1={SPOT_HEIGHT * 0.65}
            x2={SPOT_WIDTH * 0.8}
            y2={SPOT_HEIGHT * 0.65}
            stroke={stroke}
            strokeOpacity="0.35"
            strokeDasharray="3 3"
          />
          <line
            x1={SPOT_WIDTH * 0.2}
            y1={SPOT_HEIGHT * 0.85}
            x2={SPOT_WIDTH * 0.8}
            y2={SPOT_HEIGHT * 0.85}
            stroke={stroke}
            strokeOpacity="0.35"
            strokeDasharray="3 3"
          />
        </g>
      )}

      {spot.spotType === 'ELECTRIC' ? (
        <g transform={`translate(${SPOT_WIDTH - 14}, 4)`}>
          <circle r="6" cx="6" cy="6" fill="#fbbf24" />
          <Zap x="2" y="2" width="8" height="8" stroke="white" fill="white" />
        </g>
      ) : null}
    </g>
  );
}

function CarGlyph({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  return (
    <g transform={`translate(${cx - 14}, ${cy - 10})`} pointerEvents="none">
      <rect width="28" height="14" rx="4" fill={color} />
      <rect x="3" y="-3" width="22" height="9" rx="3" fill={color} opacity="0.85" />
      <rect x="6" y="-1" width="6" height="5" rx="1.2" fill="white" opacity="0.7" />
      <rect x="16" y="-1" width="6" height="5" rx="1.2" fill="white" opacity="0.7" />
      <circle cx="6" cy="14" r="2.2" fill="#0f172a" />
      <circle cx="22" cy="14" r="2.2" fill="#0f172a" />
    </g>
  );
}

function EntryMarker({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width="64" height="22" rx="11" fill="var(--color-status-available)" />
      <DoorOpen x="6" y="4" width="14" height="14" stroke="white" fill="white" strokeWidth="1.5" />
      <text x="24" y="15" fontSize="10" fontWeight="700" fill="white">
        Entrada
      </text>
    </g>
  );
}

function ExitMarker({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width="64" height="22" rx="11" fill="var(--color-primary)" />
      <MoveRight x="6" y="4" width="14" height="14" stroke="white" fill="white" strokeWidth="1.5" />
      <text x="24" y="15" fontSize="10" fontWeight="700" fill="white">
        Saída
      </text>
    </g>
  );
}

function CameraMarker({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r="14" cx="14" cy="14" fill="#0f172a" />
      <Camera x="7" y="7" width="14" height="14" stroke="white" fill="none" strokeWidth="1.5" />
      <text x="14" y="38" fontSize="9" fontWeight="600" fill="#475569" textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function CorridorMarker({ x, y, width }: { x: number; y: number; width: number }) {
  const dashCount = Math.floor(width / 28);
  return (
    <g>
      <rect x={x} y={y} width={width} height={CORRIDOR_HEIGHT - 12} rx="8" fill="#0f172a" opacity="0.04" />
      {Array.from({ length: dashCount }).map((_, i) => (
        <rect
          key={i}
          x={x + 8 + i * 28}
          y={y + (CORRIDOR_HEIGHT - 12) / 2 - 1}
          width="16"
          height="2"
          rx="1"
          fill="#94a3b8"
        />
      ))}
    </g>
  );
}
