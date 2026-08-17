import { useMemo, useState } from 'react';

import { Card, CardContent } from '@/ui/card';
import { Skeleton } from '@/ui/skeleton';
import { AddDriverModal } from '@/features/drivers/add-driver-modal';
import { UnassignedVehicleList } from '@/features/drivers/unassigned-vehicle-list';
import { useDrivers, useVehicles } from '@/features/drivers/hooks/use-drivers';

export function DriversScreen() {
  const driversQuery = useDrivers();
  const vehiclesQuery = useVehicles();
  const [lastRegisteredDriverId, setLastRegisteredDriverId] = useState<string | null>(null);

  const unassignedVehicles = useMemo(
    () => (vehiclesQuery.data ?? []).filter((vehicle) => vehicle.driverId === null),
    [vehiclesQuery.data],
  );

  const loading = driversQuery.isLoading || vehiclesQuery.isLoading;
  const failed = driversQuery.isError || vehiclesQuery.isError;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="px-1 text-xs text-[var(--color-text-tertiary)]">
          {driversQuery.data?.length ?? 0} motoristas cadastrados
        </p>
        <AddDriverModal onRegistered={setLastRegisteredDriverId} />
      </div>

      <Section
        title="Veículos aguardando motorista"
        hint={`${unassignedVehicles.length} sem atribuição`}
      >
        {loading ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : failed ? (
          <Card>
            <CardContent className="py-10 text-center">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
                Não foi possível carregar veículos e motoristas
              </h2>
            </CardContent>
          </Card>
        ) : (
          <UnassignedVehicleList
            vehicles={unassignedVehicles}
            drivers={driversQuery.data ?? []}
            preselectedDriverId={lastRegisteredDriverId}
          />
        )}
      </Section>
    </div>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
          {title}
        </h2>
        <span className="text-xs text-[var(--color-text-tertiary)]">{hint}</span>
      </div>
      {children}
    </section>
  );
}
