import { Bell, Car, MoreVertical } from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { Button } from '@/ui/button';

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Dashboard',
  '/map': 'Mapa de Vagas',
  '/cameras': 'Monitoramento',
  '/activity': 'Atividade',
};

export function MobileHeader() {
  const { pathname } = useLocation();
  const label = ROUTE_LABELS[pathname] ?? 'Dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-brand text-white shadow-brand"
            aria-hidden
          >
            <Car className="h-5 w-5" strokeWidth={2.25} />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-tertiary)]">
              Parking Manager
            </span>
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              {label}
            </span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Notificações" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 inline-flex h-2 w-2 rounded-full bg-[var(--color-primary)]" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Menu">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
