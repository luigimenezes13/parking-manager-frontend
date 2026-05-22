import { Camera as CameraIcon, ChevronRight } from 'lucide-react';

import type { Camera, CameraStatus } from '@/domain/camera';
import { Badge } from '@/ui/badge';
import { Card } from '@/ui/card';
import { cn } from '@/ui/utils';
import { formatTime } from '@/lib/date';

interface CameraStatusListProps {
  cameras: Camera[];
  activeId?: string;
  onSelect?: (camera: Camera) => void;
}

export function CameraStatusList({ cameras, activeId, onSelect }: CameraStatusListProps) {
  return (
    <Card>
      <ul className="divide-y divide-[var(--color-border)]">
        {cameras.map((camera) => {
          const isActive = camera.id === activeId;
          const isSelectable = onSelect !== undefined;
          return (
            <li key={camera.id}>
              <button
                type="button"
                onClick={() => onSelect?.(camera)}
                disabled={!isSelectable}
                className={cn(
                  'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors',
                  isSelectable && 'hover:bg-[var(--color-surface-secondary)] active:scale-[0.998]',
                  isActive && 'bg-[var(--color-surface-secondary)]',
                )}
              >
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg',
                    statusBg(camera.status),
                  )}
                >
                  <CameraIcon className={cn('h-5 w-5', statusFg(camera.status))} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                      {camera.name}
                    </span>
                    <StatusBadge status={camera.status} />
                  </div>
                  <span className="truncate text-xs text-[var(--color-text-tertiary)]">
                    {camera.lastSeenAt
                      ? `Último heartbeat às ${formatTime(camera.lastSeenAt)}`
                      : 'Sem heartbeat ainda'}
                  </span>
                </div>
                {isSelectable ? (
                  <ChevronRight className="h-4 w-4 text-[var(--color-text-tertiary)]" />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function StatusBadge({ status }: { status: CameraStatus }) {
  if (status === 'ONLINE') return <Badge variant="success">Online</Badge>;
  if (status === 'UNREGISTERED') return <Badge variant="muted">Aguardando</Badge>;
  return <Badge variant="destructive">Offline</Badge>;
}

function statusBg(status: CameraStatus): string {
  if (status === 'ONLINE') return 'bg-[var(--color-status-available-soft)]';
  if (status === 'UNREGISTERED') return 'bg-[var(--color-surface-tertiary)]';
  return 'bg-[var(--color-status-offline-soft)]';
}

function statusFg(status: CameraStatus): string {
  if (status === 'ONLINE') return 'text-[var(--color-status-available)]';
  if (status === 'UNREGISTERED') return 'text-[var(--color-text-secondary)]';
  return 'text-[var(--color-status-offline)]';
}
