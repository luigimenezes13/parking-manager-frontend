import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { UpdateDriverInfoInput } from '@/infra/gateways/driver-gateway';
import type { UpdateVehicleAppearanceInput } from '@/infra/gateways/vehicle-gateway';
import { useGateways } from '@/infra/di/gateways-provider';

export function useUpdateVehicleAppearance() {
  const { vehicle } = useGateways();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateVehicleAppearanceInput) => vehicle.updateAppearance(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['parking-map'], exact: false });
      void queryClient.invalidateQueries({ queryKey: ['vehicles'], exact: false });
    },
  });
}

export function useUpdateDriverInfo() {
  const { driver } = useGateways();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateDriverInfoInput) => driver.updateInfo(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['parking-map'], exact: false });
      void queryClient.invalidateQueries({ queryKey: ['drivers'], exact: false });
    },
  });
}
