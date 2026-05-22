import { motion } from 'motion/react';
import { CircleCheck, CircleX, Gauge } from 'lucide-react';

import type { OccupancySummary } from '@/domain/parking-lot';
import { Card } from '@/ui/card';
import { cn } from '@/ui/utils';

interface StatsCardsProps {
  occupancy: OccupancySummary;
}

export function StatsCards({ occupancy }: StatsCardsProps) {
  const occupancyRate =
    occupancy.totalSpots === 0
      ? 0
      : Math.round((occupancy.occupiedSpots / occupancy.totalSpots) * 100);

  const items = [
    {
      label: 'Vagas livres',
      value: occupancy.availableSpots,
      hint: 'disponíveis agora',
      icon: CircleCheck,
      accent: 'available',
    },
    {
      label: 'Ocupadas',
      value: occupancy.occupiedSpots,
      hint: 'com sessão ativa',
      icon: CircleX,
      accent: 'occupied',
    },
    {
      label: 'Taxa de ocupação',
      value: `${occupancyRate}%`,
      hint: `${occupancy.occupiedSpots} de ${occupancy.totalSpots}`,
      icon: Gauge,
      accent: occupancyRate > 80 ? 'occupied' : 'maintenance',
    },
  ] as const;

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: index * 0.07, ease: 'easeOut' }}
        >
          <StatTile {...item} />
        </motion.div>
      ))}
    </div>
  );
}

type Accent = 'available' | 'occupied' | 'maintenance';

interface StatTileProps {
  label: string;
  value: number | string;
  hint: string;
  icon: typeof CircleCheck;
  accent: Accent;
}

function StatTile({ label, value, hint, icon: Icon, accent }: StatTileProps) {
  const accentBg = {
    available: 'bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]',
    occupied: 'bg-[var(--color-status-occupied-soft)] text-[var(--color-status-occupied)]',
    maintenance: 'bg-[var(--color-status-maintenance-soft)] text-[var(--color-status-maintenance)]',
  }[accent];

  return (
    <Card className="overflow-hidden p-4">
      <div className="flex items-start justify-between">
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', accentBg)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3">
        <div className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          {value}
        </div>
        <div className="mt-0.5 text-xs font-medium uppercase tracking-wider text-[var(--color-text-tertiary)]">
          {label}
        </div>
        <p className="mt-1 text-[11px] text-[var(--color-text-quaternary)]">{hint}</p>
      </div>
    </Card>
  );
}
