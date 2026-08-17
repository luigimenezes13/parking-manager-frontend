import { Activity, Camera, Home, MapPin, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import type { ComponentType, SVGProps } from 'react';

import { cn } from '@/ui/utils';

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/map', label: 'Mapa', icon: MapPin },
  { to: '/cameras', label: 'Câmeras', icon: Camera },
  { to: '/activity', label: 'Atividade', icon: Activity },
  { to: '/drivers', label: 'Motoristas', icon: Users },
];

export function BottomNavigation() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)] bg-white/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto flex max-w-3xl items-stretch justify-around px-2">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink to={item.to} end={item.to === '/'} className="block">
              {({ isActive }) => (
                <span
                  className={cn(
                    'relative flex h-16 flex-col items-center justify-center gap-1 transition-colors active:scale-95',
                    isActive
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]',
                  )}
                >
                  {isActive ? (
                    <span className="absolute top-0 h-0.5 w-10 rounded-full bg-[var(--color-primary)]" />
                  ) : null}
                  <item.icon className="h-5 w-5" />
                  <span className="text-[11px] font-medium tracking-tight">{item.label}</span>
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
