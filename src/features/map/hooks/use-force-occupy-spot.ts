import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useGateways } from '@/infra/di/gateways-provider';

interface ForceOccupySpotInput {
  spotId: string;
  plate: string;
}

export function useForceOccupySpot() {
  const { parkingSession } = useGateways();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ spotId, plate }: ForceOccupySpotInput) =>
      parkingSession.forceOccupy(spotId, plate),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['parking-map'], exact: false });
      void queryClient.invalidateQueries({ queryKey: ['activity-events'], exact: false });
    },
  });
}
