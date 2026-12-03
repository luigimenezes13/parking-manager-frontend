export type ActivityType =
  | 'VEHICLE_REGISTERED'
  | 'VEHICLE_ENTERED'
  | 'SPOT_OCCUPIED'
  | 'SPOT_RELEASED'
  | 'VEHICLE_EXITED'
  | 'SESSION_STARTED'
  | 'SESSION_FINISHED'
  | 'MANUAL_FORCE_FINISH'
  | 'MANUAL_FORCE_PLATE'
  | 'MANUAL_FORCE_OCCUPY'
  | 'SPOT_MAINTENANCE_ON'
  | 'SPOT_MAINTENANCE_OFF'
  | 'CAMERA_ONLINE'
  | 'CAMERA_OFFLINE';

export const ACTIVITY_TYPES: ReadonlyArray<ActivityType> = [
  'VEHICLE_REGISTERED',
  'VEHICLE_ENTERED',
  'SPOT_OCCUPIED',
  'SPOT_RELEASED',
  'VEHICLE_EXITED',
  'SESSION_STARTED',
  'SESSION_FINISHED',
  'MANUAL_FORCE_FINISH',
  'MANUAL_FORCE_PLATE',
  'MANUAL_FORCE_OCCUPY',
  'SPOT_MAINTENANCE_ON',
  'SPOT_MAINTENANCE_OFF',
  'CAMERA_ONLINE',
  'CAMERA_OFFLINE',
];

export interface ActivityEvent {
  id: string;
  parkingLotId: string;
  sessionId: string | null;
  vehicleId: string | null;
  spotId: string | null;
  cameraId: string | null;
  type: ActivityType;
  payload: Record<string, unknown>;
  occurredAt: string;
}

export interface ActivityListResult {
  items: ActivityEvent[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ActivityFilters {
  from?: string;
  to?: string;
  types?: ActivityType[];
  plate?: string;
  spotId?: string;
  vehicleId?: string;
}

export interface ActivityPagination {
  page: number;
  pageSize: number;
}

export interface ActivityDaySummary {
  date: string;
  entries: number;
  exits: number;
  spotsOccupied: number;
  spotsReleased: number;
  manualActions: number;
}

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  VEHICLE_REGISTERED: 'Veículo novo registrado',
  VEHICLE_ENTERED: 'Veículo entrou',
  SPOT_OCCUPIED: 'Vaga ocupada',
  SPOT_RELEASED: 'Vaga liberada',
  VEHICLE_EXITED: 'Veículo saiu',
  SESSION_STARTED: 'Sessão iniciada',
  SESSION_FINISHED: 'Sessão encerrada',
  MANUAL_FORCE_FINISH: 'Finalização forçada',
  MANUAL_FORCE_PLATE: 'Placa atribuída manualmente',
  MANUAL_FORCE_OCCUPY: 'Vaga atribuída manualmente',
  SPOT_MAINTENANCE_ON: 'Vaga em manutenção',
  SPOT_MAINTENANCE_OFF: 'Manutenção encerrada',
  CAMERA_ONLINE: 'Câmera online',
  CAMERA_OFFLINE: 'Câmera offline',
};
