import { ArrowDownLeft, ArrowUpRight, Wrench } from 'lucide-react';

import type { ActivityDaySummary } from '@/domain/activity';
import { Card, CardContent } from '@/ui/card';
import { cn } from '@/ui/utils';

interface DaySummaryCardProps {
  summary: ActivityDaySummary;
}

export function DaySummaryCard({ summary }: DaySummaryCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 py-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
            Resumo de {summary.date}
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Tile
            icon={<ArrowDownLeft className="h-4 w-4" />}
            label="Entradas"
            value={summary.entries}
            accent="bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]"
          />
          <Tile
            icon={<ArrowUpRight className="h-4 w-4" />}
            label="Saídas"
            value={summary.exits}
            accent="bg-[var(--color-status-occupied-soft)] text-[var(--color-status-occupied)]"
          />
          <Tile
            icon={<Wrench className="h-4 w-4" />}
            label="Ações"
            value={summary.manualActions}
            accent="bg-[var(--color-accent)] text-[var(--color-primary)]"
          />
        </div>
      </CardContent>
    </Card>
  );
}

function Tile({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg border border-[var(--color-border)] bg-white p-3">
      <span className={cn('flex h-7 w-7 items-center justify-center rounded-md', accent)}>
        {icon}
      </span>
      <div>
        <div className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
          {value}
        </div>
        <div className="text-[10px] uppercase tracking-wider text-[var(--color-text-tertiary)]">
          {label}
        </div>
      </div>
    </div>
  );
}
