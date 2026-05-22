import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { ActivityEvent, ActivityListResult } from '@/domain/activity';
import { ACTIVITY_TYPE_LABELS } from '@/domain/activity';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { formatTime } from '@/lib/date';
import { ActivityRowActions } from '@/features/activity/activity-row-actions';

interface ActivityTableProps {
  result: ActivityListResult;
  onPageChange: (page: number) => void;
}

export function ActivityTable({ result, onPageChange }: ActivityTableProps) {
  const { items, total, page, pageSize } = result;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  if (items.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-1 py-10 text-center">
        <p className="text-sm font-medium text-[var(--color-text-primary)]">
          Nenhum evento no período
        </p>
        <p className="text-xs text-[var(--color-text-tertiary)]">
          Ajuste os filtros ou aguarde novas detecções.
        </p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-[var(--color-border)]">
        {items.map((event) => (
          <Row key={event.id} event={event} />
        ))}
      </ul>
      <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-xs text-[var(--color-text-tertiary)]">
        <span>
          {from}–{to} de {total}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-2 font-medium text-[var(--color-text-primary)]">
            {page}/{totalPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function Row({ event }: { event: ActivityEvent }) {
  const plate = event.payload.licensePlate as string | null | undefined;
  const spotCode = event.payload.spotCode as string | undefined;
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[var(--color-text-primary)]">
            {ACTIVITY_TYPE_LABELS[event.type]}
          </span>
          {plate ? (
            <span className="rounded-md bg-[var(--color-surface-tertiary)] px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[var(--color-text-secondary)]">
              {plate}
            </span>
          ) : null}
          {spotCode ? (
            <span className="rounded-md bg-[var(--color-surface-tertiary)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              vaga {spotCode}
            </span>
          ) : null}
        </div>
        <span className="truncate text-[11px] text-[var(--color-text-tertiary)]">
          {event.sessionId ? `sessão ${event.sessionId.slice(0, 8)}` : 'sem sessão'}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <div className="flex flex-col items-end text-right">
          <span className="text-xs font-semibold text-[var(--color-text-primary)]">
            {formatTime(event.occurredAt)}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-tertiary)]">
            {new Date(event.occurredAt).toLocaleDateString('pt-BR')}
          </span>
        </div>
        <ActivityRowActions event={event} />
      </div>
    </li>
  );
}
