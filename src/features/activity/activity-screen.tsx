import { useMemo, useState } from 'react';

import type { ActivityFilters as ActivityFiltersValue } from '@/domain/activity';
import { Card, CardContent } from '@/ui/card';
import { Skeleton } from '@/ui/skeleton';
import { DaySummaryCard } from '@/features/activity/day-summary-card';
import {
  ActivityFilters,
  type ActivityFilterState,
} from '@/features/activity/activity-filters';
import { ActivityTable } from '@/features/activity/activity-table';
import { ActivityLiveFeed } from '@/features/activity/activity-live-feed';
import {
  useActivityEvents,
  useActivityStream,
  useDaySummary,
} from '@/features/activity/hooks/use-activity';

const PAGE_SIZE = 25;

const today = (): string => new Date().toISOString().slice(0, 10);

export function ActivityScreen() {
  const [page, setPage] = useState(1);
  const [filterState, setFilterState] = useState<ActivityFilterState>({
    from: '',
    to: '',
    types: [],
    plate: '',
  });

  const filters: ActivityFiltersValue = useMemo(
    () => ({
      from: filterState.from ? new Date(filterState.from).toISOString() : undefined,
      to: filterState.to ? new Date(filterState.to).toISOString() : undefined,
      types: filterState.types.length > 0 ? filterState.types : undefined,
      plate: filterState.plate.trim() || undefined,
    }),
    [filterState],
  );

  const summaryQuery = useDaySummary(today());
  const eventsQuery = useActivityEvents(filters, { page, pageSize: PAGE_SIZE });
  const liveEvents = useActivityStream();

  return (
    <div className="flex flex-col gap-4">
      {summaryQuery.isLoading ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : summaryQuery.data ? (
        <DaySummaryCard summary={summaryQuery.data} />
      ) : null}

      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
          Ao vivo
        </h2>
        <ActivityLiveFeed events={liveEvents} />
      </section>

      <ActivityFilters
        value={filterState}
        onChange={(next) => {
          setFilterState(next);
          setPage(1);
        }}
      />

      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
          Histórico
        </h2>
        {eventsQuery.isLoading && !eventsQuery.data ? (
          <Skeleton className="h-72 w-full rounded-xl" />
        ) : eventsQuery.isError || !eventsQuery.data ? (
          <Card>
            <CardContent className="py-12 text-center">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
                Não foi possível carregar a atividade
              </h2>
            </CardContent>
          </Card>
        ) : (
          <ActivityTable result={eventsQuery.data} onPageChange={setPage} />
        )}
      </section>
    </div>
  );
}
