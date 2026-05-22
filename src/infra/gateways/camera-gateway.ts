import type { Camera } from '@/domain/camera';

export interface RegisterCameraInput {
  parkingLotId: string;
  name: string;
  streamUrl: string;
}

export interface UpdateCameraInput {
  cameraId: string;
  name?: string;
  streamUrl?: string;
}

export interface CameraGateway {
  list(parkingLotId: string): Promise<Camera[]>;
  getById(cameraId: string): Promise<Camera>;
  register(input: RegisterCameraInput): Promise<{ id: string }>;
  update(input: UpdateCameraInput): Promise<Camera>;
  recordHeartbeat(cameraId: string): Promise<Camera>;
  deactivate(cameraId: string): Promise<Camera>;
}
