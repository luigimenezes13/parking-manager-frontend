import { createContext, useContext, useMemo, type ReactNode } from 'react';

import type { ParkingLotGateway } from '@/infra/gateways/parking-lot-gateway';
import type { CameraGateway } from '@/infra/gateways/camera-gateway';
import type { ActivityGateway } from '@/infra/gateways/activity-gateway';
import type { ParkingSessionGateway } from '@/infra/gateways/parking-session-gateway';
import type { DriverGateway } from '@/infra/gateways/driver-gateway';
import type { VehicleGateway } from '@/infra/gateways/vehicle-gateway';
import { HttpParkingLotGateway } from '@/infra/gateways/http-parking-lot-gateway';
import { HttpCameraGateway } from '@/infra/gateways/http-camera-gateway';
import { HttpActivityGateway } from '@/infra/gateways/http-activity-gateway';
import { HttpParkingSessionGateway } from '@/infra/gateways/http-parking-session-gateway';
import { HttpDriverGateway } from '@/infra/gateways/http-driver-gateway';
import { HttpVehicleGateway } from '@/infra/gateways/http-vehicle-gateway';

interface Gateways {
  parkingLot: ParkingLotGateway;
  camera: CameraGateway;
  activity: ActivityGateway;
  parkingSession: ParkingSessionGateway;
  driver: DriverGateway;
  vehicle: VehicleGateway;
  defaultParkingLotId: string;
}

const GatewaysContext = createContext<Gateways | null>(null);

interface GatewaysProviderProps {
  children: ReactNode;
}

export function GatewaysProvider({ children }: GatewaysProviderProps) {
  const value = useMemo<Gateways>(() => {
    const lotId =
      (import.meta.env.VITE_DEFAULT_PARKING_LOT_ID as string | undefined) ??
      '11111111-1111-4111-8111-111111111111';
    return {
      parkingLot: new HttpParkingLotGateway(),
      camera: new HttpCameraGateway(),
      activity: new HttpActivityGateway(),
      parkingSession: new HttpParkingSessionGateway(),
      driver: new HttpDriverGateway(),
      vehicle: new HttpVehicleGateway(),
      defaultParkingLotId: lotId,
    };
  }, []);

  return <GatewaysContext.Provider value={value}>{children}</GatewaysContext.Provider>;
}

export function useGateways(): Gateways {
  const context = useContext(GatewaysContext);
  if (context === null) {
    throw new Error('useGateways must be used within a GatewaysProvider');
  }
  return context;
}
