import { ChevronRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Card, CardContent } from '@/ui/card';
import { Skeleton } from '@/ui/skeleton';
import { FacilityInfoCard } from '@/features/home/facility-info-card';
import { StatsCards } from '@/features/home/stats-cards';
import { useOccupancy } from '@/features/home/hooks/use-occupancy';

export function HomeScreen() {
  const { data, isLoading, isError } = useOccupancy();

  if (isLoading) return <HomeSkeleton />;
  if (isError || !data) return <HomeError />;

  const occupancyRate =
    data.occupancy.totalSpots === 0
      ? 0
      : Math.round((data.occupancy.occupiedSpots / data.occupancy.totalSpots) * 100);

  return (
    <div className="flex flex-col gap-4">
      <FacilityInfoCard
        name={data.parkingLot.name}
        address={data.parkingLot.address}
        totalCapacity={data.parkingLot.totalCapacity}
      />

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
            Estado da operação
          </h2>
          <span className="text-xs font-medium text-[var(--color-text-quaternary)]">
            atualizado a cada 10s
          </span>
        </div>
        <StatsCards occupancy={data.occupancy} />
      </section>

      <Card className="overflow-hidden">
        <CardContent className="flex flex-col gap-4 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-primary)]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                Pico de ocupação às 14:00
              </h3>
              <p className="text-xs text-[var(--color-text-tertiary)]">
                Histórico baseado nas últimas 24 horas
              </p>
            </div>
          </div>

          <div className="relative h-20 overflow-hidden rounded-lg bg-[var(--color-surface-secondary)] p-2">
            <SparklineMock rate={occupancyRate} />
          </div>

          <Link
            to="/activity"
            className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-secondary)] active:scale-[0.99]"
          >
            <span>Ver atividade detalhada</span>
            <ChevronRight className="h-4 w-4 text-[var(--color-text-tertiary)]" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function SparklineMock({ rate }: { rate: number }) {
  const points = Array.from({ length: 16 }, (_, i) => {
    const phase = i / 15;
    const noise = Math.sin(phase * 6.28) * 8;
    const base = 32 + (rate / 100) * 28 + noise;
    return `${(phase * 100).toFixed(0)},${(70 - base).toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 100 70" preserveAspectRatio="none" className="h-full w-full">
      <defs>
        <linearGradient id="sparkline-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={points} fill="none" stroke="var(--color-primary)" strokeWidth="1.5" />
      <polygon points={`0,70 ${points} 100,70`} fill="url(#sparkline-fill)" />
    </svg>
  );
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-40 w-full rounded-xl" />
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
      <Skeleton className="h-56 w-full rounded-xl" />
    </div>
  );
}

function HomeError() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
          Não foi possível carregar a operação
        </h2>
        <p className="text-sm text-[var(--color-text-tertiary)]">Tente recarregar a página.</p>
      </CardContent>
    </Card>
  );
}
