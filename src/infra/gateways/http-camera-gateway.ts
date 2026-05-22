import type { Camera } from '@/domain/camera';
import type {
  CameraGateway,
  RegisterCameraInput,
  UpdateCameraInput,
} from '@/infra/gateways/camera-gateway';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/infra/http/api-client';

export class HttpCameraGateway implements CameraGateway {
  list(parkingLotId: string): Promise<Camera[]> {
    return apiGet<Camera[]>(`/parking-lots/${parkingLotId}/cameras`);
  }

  getById(cameraId: string): Promise<Camera> {
    return apiGet<Camera>(`/cameras/${cameraId}`);
  }

  register(input: RegisterCameraInput): Promise<{ id: string }> {
    return apiPost<{ id: string }>(`/parking-lots/${input.parkingLotId}/cameras`, {
      name: input.name,
      streamUrl: input.streamUrl,
    });
  }

  update(input: UpdateCameraInput): Promise<Camera> {
    const body: Record<string, string> = {};
    if (typeof input.name === 'string') body.name = input.name;
    if (typeof input.streamUrl === 'string') body.streamUrl = input.streamUrl;
    return apiPatch<Camera>(`/cameras/${input.cameraId}`, body);
  }

  recordHeartbeat(cameraId: string): Promise<Camera> {
    return apiPost<Camera>(`/cameras/${cameraId}/heartbeat`);
  }

  deactivate(cameraId: string): Promise<Camera> {
    return apiDelete<Camera>(`/cameras/${cameraId}`);
  }
}
