export type CameraStatus = 'ONLINE' | 'OFFLINE' | 'UNREGISTERED';

export interface Camera {
  id: string;
  parkingLotId: string;
  name: string;
  streamUrl: string;
  status: CameraStatus;
  lastSeenAt: string | null;
  deactivatedAt: string | null;
}
