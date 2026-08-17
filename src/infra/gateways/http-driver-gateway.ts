import type { Driver } from '@/domain/driver';
import type {
  DriverGateway,
  RegisterDriverInput,
  UpdateDriverInfoInput,
} from '@/infra/gateways/driver-gateway';
import { apiGet, apiPatch, apiPost } from '@/infra/http/api-client';

export class HttpDriverGateway implements DriverGateway {
  list(): Promise<Driver[]> {
    return apiGet<Driver[]>('/drivers');
  }

  register(input: RegisterDriverInput): Promise<{ id: string }> {
    return apiPost<{ id: string }>('/drivers', {
      cnh: input.cnh,
      name: input.name,
      email: input.email,
      phone: input.phone,
    });
  }

  updateInfo(input: UpdateDriverInfoInput): Promise<Driver> {
    return apiPatch<Driver>(`/drivers/${input.driverId}`, {
      name: input.name,
      email: input.email,
      phone: input.phone,
    });
  }
}
