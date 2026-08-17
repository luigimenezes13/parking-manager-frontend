import { Bell, CarFront, ChevronRight, LogIn, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';

import type { Notification, NotificationTone } from '@/domain/notification';
import { Button } from '@/ui/button';
import { formatTime } from '@/lib/date';
import { useNotifications } from '@/features/notifications/hooks/use-notifications';

const TONE_ICONS: Record<NotificationTone, typeof LogIn> = {
  entry: LogIn,
  exit: LogOut,
  attention: CarFront,
};

const TONE_STYLES: Record<NotificationTone, string> = {
  entry: 'bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]',
  exit: 'bg-[var(--color-status-offline-soft)] text-[var(--color-status-offline)]',
  attention:
    'bg-[var(--color-status-maintenance-soft)] text-[var(--color-status-maintenance)]',
};

export function NotificationBell() {
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const togglePanel = (open: boolean): void => {
    if (open) markAllAsRead();
  };

  return (
    <DropdownMenu onOpenChange={togglePanel}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notificações" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span
              aria-label={`${unreadCount} não lidas`}
              className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-bold leading-[18px] text-white"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-xl"
        >
          <DropdownMenuLabel className="flex items-baseline justify-between px-3 py-2.5">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Notificações
            </span>
            <span className="text-[11px] text-[var(--color-text-tertiary)]">
              Entradas, saídas e veículos novos
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="h-px bg-[var(--color-border)]" />

          {notifications.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[var(--color-text-tertiary)]">
              Nenhuma movimentação registrada ainda.
            </p>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto py-1">
              {notifications.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  onSelect={() => navigate('/drivers')}
                />
              ))}
            </div>
          )}

          <DropdownMenuSeparator className="h-px bg-[var(--color-border)]" />
          <DropdownMenuItem
            onSelect={() => navigate('/activity')}
            className="flex cursor-pointer items-center justify-between px-3 py-2.5 text-sm font-medium text-[var(--color-primary)] outline-none focus:bg-[var(--color-accent)]"
          >
            Ver toda a atividade
            <ChevronRight className="h-4 w-4" />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
}

function NotificationRow({
  notification,
  onSelect,
}: {
  notification: Notification;
  onSelect: () => void;
}) {
  const Icon = TONE_ICONS[notification.tone];
  const needsDriver = notification.type === 'VEHICLE_REGISTERED';

  const body = (
    <>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONE_STYLES[notification.tone]}`}
        aria-hidden
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[13px] font-semibold text-[var(--color-text-primary)]">
          {notification.title}
        </span>
        <span className="truncate text-[11px] text-[var(--color-text-tertiary)]">
          {notification.detail}
        </span>
      </span>
      <span className="ml-auto shrink-0 self-start text-[11px] font-medium text-[var(--color-text-secondary)]">
        {formatTime(notification.occurredAt)}
      </span>
    </>
  );

  if (!needsDriver) {
    return <div className="flex items-center gap-2.5 px-3 py-2">{body}</div>;
  }

  return (
    <DropdownMenuItem
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2.5 px-3 py-2 outline-none focus:bg-[var(--color-accent)]"
    >
      {body}
      <ChevronRight className="h-3.5 w-3.5 shrink-0 self-center text-[var(--color-primary)]" />
    </DropdownMenuItem>
  );
}
