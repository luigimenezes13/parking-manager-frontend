import type { Driver } from '@/domain/driver';

export interface RegisterDriverInput {
  cnh: string;
  name: string;
  email: string;
  phone: string;
}

export interface UpdateDriverInfoInput {
  driverId: string;
  name: string;
  email: string;
  phone: string;
}

export interface DriverGateway {
  list(): Promise<Driver[]>;
  register(input: RegisterDriverInput): Promise<{ id: string }>;
  updateInfo(input: UpdateDriverInfoInput): Promise<Driver>;
}
