import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Driver } from '@/domain/driver';
import type { Vehicle } from '@/domain/vehicle';
import type { RegisterDriverInput } from '@/infra/gateways/driver-gateway';
import type { AssignVehicleOwnerInput } from '@/infra/gateways/vehicle-gateway';
import { useGateways } from '@/infra/di/gateways-provider';

export function useDrivers() {
  const { driver } = useGateways();
  return useQuery<Driver[]>({
    queryKey: ['drivers'],
    queryFn: () => driver.list(),
    staleTime: 30_000,
  });
}

export function useVehicles() {
  const { vehicle, defaultParkingLotId } = useGateways();
  return useQuery<Vehicle[]>({
    queryKey: ['vehicles', defaultParkingLotId],
    queryFn: () => vehicle.listByParkingLot(defaultParkingLotId),
    staleTime: 10_000,
  });
}

export function useRegisterDriver() {
  const { driver } = useGateways();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegisterDriverInput) => driver.register(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drivers'] }),
  });
}

export function useAssignVehicleOwner() {
  const { vehicle } = useGateways();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AssignVehicleOwnerInput) => vehicle.assignOwner(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['vehicles'], exact: false });
      void queryClient.invalidateQueries({ queryKey: ['notifications'], exact: false });
      void queryClient.invalidateQueries({ queryKey: ['parking-map'], exact: false });
    },
  });
}
