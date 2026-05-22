import { useQuery } from '@tanstack/react-query';

import { useGateways } from '@/infra/di/gateways-provider';

export function useCameras() {
  const { camera, defaultParkingLotId } = useGateways();
  return useQuery({
    queryKey: ['cameras', defaultParkingLotId],
    queryFn: () => camera.list(defaultParkingLotId),
    refetchInterval: 30_000,
  });
}
