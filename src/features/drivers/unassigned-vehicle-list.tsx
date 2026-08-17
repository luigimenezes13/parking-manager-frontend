import { useState } from 'react';
import { Car, Link2 } from 'lucide-react';
import { toast } from 'sonner';

import type { Driver } from '@/domain/driver';
import type { Vehicle } from '@/domain/vehicle';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { Card, CardContent } from '@/ui/card';
import { useAssignVehicleOwner } from '@/features/drivers/hooks/use-drivers';

interface UnassignedVehicleListProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  preselectedDriverId: string | null;
}

export function UnassignedVehicleList({
  vehicles,
  drivers,
  preselectedDriverId,
}: UnassignedVehicleListProps) {
  if (vehicles.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
          <Car className="h-8 w-8 text-[var(--color-status-available)]" />
          <p className="text-sm font-medium text-[var(--color-text-primary)]">
            Todos os veículos têm motorista
          </p>
          <p className="text-xs text-[var(--color-text-tertiary)]">
            Novos veículos detectados pelas câmeras aparecem aqui.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {vehicles.map((vehicle) => (
        <VehicleRow
          key={vehicle.id}
          vehicle={vehicle}
          drivers={drivers}
          preselectedDriverId={preselectedDriverId}
        />
      ))}
    </ul>
  );
}

function VehicleRow({
  vehicle,
  drivers,
  preselectedDriverId,
}: {
  vehicle: Vehicle;
  drivers: Driver[];
  preselectedDriverId: string | null;
}) {
  const [driverId, setDriverId] = useState<string>(preselectedDriverId ?? '');
  const assignOwner = useAssignVehicleOwner();

  const assign = (): void => {
    assignOwner.mutate(
      { vehicleId: vehicle.id, driverId },
      {
        onSuccess: () => {
          toast.success(`${vehicle.licensePlate} atribuída ao motorista`);
        },
        onError: (error) => {
          toast.error('Falha ao atribuir motorista', {
            description: error instanceof Error ? error.message : undefined,
          });
        },
      },
    );
  };

  const noDrivers = drivers.length === 0;

  return (
    <li>
      <Card>
        <CardContent className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-primary)]"
              aria-hidden
            >
              <Car className="h-5 w-5" />
            </span>
            <div className="flex flex-col">
              <span className="font-mono text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">
                {vehicle.licensePlate}
              </span>
              <span className="text-xs text-[var(--color-text-tertiary)]">
                {describeAppearance(vehicle)}
              </span>
            </div>
            <Badge variant="warning" className="ml-1">
              Sem motorista
            </Badge>
          </div>

          <div className="flex items-center gap-2 sm:ml-auto">
            <select
              aria-label={`Motorista para ${vehicle.licensePlate}`}
              value={driverId}
              disabled={noDrivers}
              onChange={(event) => setDriverId(event.target.value)}
              className="h-9 min-w-0 flex-1 rounded-md border border-[var(--color-border)] bg-white px-2 text-sm text-[var(--color-text-primary)] disabled:opacity-50 sm:flex-none"
            >
              <option value="">{noDrivers ? 'Cadastre um motorista' : 'Selecione…'}</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              disabled={driverId === '' || assignOwner.isPending}
              onClick={assign}
            >
              <Link2 className="h-4 w-4" />
              {assignOwner.isPending ? 'Atribuindo…' : 'Atribuir'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </li>
  );
}

function describeAppearance(vehicle: Vehicle): string {
  const parts = [vehicle.brand, vehicle.model, vehicle.color].filter(
    (part): part is string => typeof part === 'string' && part.length > 0,
  );
  return parts.length > 0 ? parts.join(' • ') : 'Detectado pela câmera';
}
