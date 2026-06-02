import { ChevronRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Card, CardContent } from '@/ui/card';
import { Skeleton } from '@/ui/skeleton';
import { FacilityInfoCard } from '@/features/home/facility-info-card';
import { StatsCards } from '@/features/home/stats-cards';
import { useOccupancy } from '@/features/home/hooks/use-occupancy';
import { useDaySummary } from '@/features/home/hooks/use-day-summary';

export function HomeScreen() {
  const { data, isLoading, isError } = useOccupancy();
  const summary = useDaySummary();

  if (isLoading) return <HomeSkeleton />;
  if (isError || !data) return <HomeError />;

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
                Resumo de hoje
              </h3>
              <p className="text-xs text-[var(--color-text-tertiary)]">
                Movimentação registrada hoje
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <DaySummaryStat label="Entradas" value={summary.data?.entries} />
            <DaySummaryStat label="Saídas" value={summary.data?.exits} />
            <DaySummaryStat label="Ocupações" value={summary.data?.spotsOccupied} />
            <DaySummaryStat label="Liberações" value={summary.data?.spotsReleased} />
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

function DaySummaryStat({ label, value }: { label: string; value: number | undefined }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-lg bg-[var(--color-surface-secondary)] px-2 py-3">
      <span className="text-lg font-semibold text-[var(--color-text-primary)]">
        {value ?? '—'}
      </span>
      <span className="text-[11px] font-medium text-[var(--color-text-tertiary)]">{label}</span>
    </div>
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
