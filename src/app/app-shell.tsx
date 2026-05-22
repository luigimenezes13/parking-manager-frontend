import { Outlet } from 'react-router-dom';

import { BottomNavigation } from '@/app/navigation/bottom-navigation';
import { MobileHeader } from '@/app/navigation/mobile-header';

export function AppShell() {
  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)]">
      <MobileHeader />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-4">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  );
}
