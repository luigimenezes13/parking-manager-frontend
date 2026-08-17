import { useState } from 'react';
import { Bell, CarFront, LogIn, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import type { Notification, NotificationTone } from '@/domain/notification';
import { Button } from '@/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/ui/sheet';
import { formatTime } from '@/lib/date';
import { useNotifications } from '@/features/notifications/hooks/use-notifications';

const TONE_ICONS: Record<NotificationTone, typeof LogIn> = {
  entry: LogIn,
  exit: LogOut,
  attention: CarFront,
};

const TONE_STYLES: Record<NotificationTone, string> = {
  entry:
    'bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]',
  exit: 'bg-[var(--color-status-offline-soft)] text-[var(--color-status-offline)]',
  attention:
    'bg-[var(--color-status-maintenance-soft)] text-[var(--color-status-maintenance)]',
};

export function NotificationBell() {
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const togglePanel = (nextOpen: boolean): void => {
    setOpen(nextOpen);
    if (nextOpen) markAllAsRead();
  };

  const goToDriverAssignment = (): void => {
    setOpen(false);
    navigate('/drivers');
  };

  return (
    <Sheet open={open} onOpenChange={togglePanel}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notificações" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span
              aria-label={`${unreadCount} notificações não lidas`}
              className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-bold leading-[18px] text-white"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-lg">Notificações</SheetTitle>
          <SheetDescription>
            Entradas, saídas e veículos novos detectados pelas câmeras
          </SheetDescription>
        </SheetHeader>

        {notifications.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--color-text-tertiary)]">
            Nenhuma movimentação registrada ainda.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-1.5">
            {notifications.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onSelect={goToDriverAssignment}
              />
            ))}
          </ul>
        )}
      </SheetContent>
    </Sheet>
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
  const actionable = notification.type === 'VEHICLE_REGISTERED';

  return (
    <li>
      <div className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONE_STYLES[notification.tone]}`}
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold text-[var(--color-text-primary)]">
            {notification.title}
          </span>
          <span className="truncate text-xs text-[var(--color-text-tertiary)]">
            {notification.detail}
          </span>
        </div>
        <div className="ml-auto flex shrink-0 flex-col items-end gap-1">
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            {formatTime(notification.occurredAt)}
          </span>
          {actionable ? (
            <button
              type="button"
              onClick={onSelect}
              className="text-[11px] font-semibold text-[var(--color-primary)] hover:underline"
            >
              Atribuir motorista
            </button>
          ) : null}
        </div>
      </div>
    </li>
  );
}
