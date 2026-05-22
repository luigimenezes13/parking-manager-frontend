import { useQuery } from '@tanstack/react-query';

import { useGateways } from '@/infra/di/gateways-provider';

export function useOccupancy() {
  const { parkingLot, defaultParkingLotId } = useGateways();

  return useQuery({
    queryKey: ['parking-map', defaultParkingLotId],
    queryFn: () => parkingLot.getMap(defaultParkingLotId),
    refetchInterval: 10_000,
  });
}
