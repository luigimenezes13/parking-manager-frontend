import { Activity } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import type { ActivityEvent } from '@/domain/activity';
import { ACTIVITY_TYPE_LABELS } from '@/domain/activity';
import { Card } from '@/ui/card';
import { formatTime } from '@/lib/date';

interface ActivityLiveFeedProps {
  events: ActivityEvent[];
}

export function ActivityLiveFeed({ events }: ActivityLiveFeedProps) {
  if (events.length === 0) {
    return (
      <Card className="flex items-center gap-2 px-4 py-3 text-xs text-[var(--color-text-tertiary)]">
        <Activity className="h-4 w-4 animate-pulse text-[var(--color-status-available)]" />
        Aguardando novos eventos…
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-[var(--color-border)]">
        <AnimatePresence initial={false}>
          {events.map((event) => (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, y: -12, backgroundColor: 'rgba(56, 189, 248, 0.16)' }}
              animate={{ opacity: 1, y: 0, backgroundColor: 'rgba(0,0,0,0)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-between gap-3 px-4 py-2 text-sm"
            >
              <div className="flex min-w-0 flex-col">
                <span className="font-semibold text-[var(--color-text-primary)]">
                  {ACTIVITY_TYPE_LABELS[event.type]}
                </span>
                <span className="truncate text-[11px] text-[var(--color-text-tertiary)]">
                  {summarizePayload(event)}
                </span>
              </div>
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                {formatTime(event.occurredAt)}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </Card>
  );
}

function summarizePayload(event: ActivityEvent): string {
  const plate = event.payload.licensePlate as string | null | undefined;
  const spotCode = event.payload.spotCode as string | undefined;
  const fragments: string[] = [];
  if (plate) fragments.push(plate);
  if (spotCode) fragments.push(`vaga ${spotCode}`);
  if (fragments.length === 0) return event.id.slice(0, 8);
  return fragments.join(' · ');
}
