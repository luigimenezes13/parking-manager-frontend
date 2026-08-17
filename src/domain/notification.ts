import type { ActivityEvent, ActivityType } from '@/domain/activity';

export const NOTIFIABLE_TYPES: ReadonlyArray<ActivityType> = [
  'VEHICLE_ENTERED',
  'VEHICLE_EXITED',
  'VEHICLE_REGISTERED',
];

export type NotificationTone = 'entry' | 'exit' | 'attention';

export interface Notification {
  id: string;
  type: ActivityType;
  tone: NotificationTone;
  title: string;
  detail: string;
  vehicleId: string | null;
  occurredAt: string;
}

const TONES: Record<string, NotificationTone> = {
  VEHICLE_ENTERED: 'entry',
  VEHICLE_EXITED: 'exit',
  VEHICLE_REGISTERED: 'attention',
};

const TITLES: Record<string, string> = {
  VEHICLE_ENTERED: 'Entrada de veículo',
  VEHICLE_EXITED: 'Saída de veículo',
  VEHICLE_REGISTERED: 'Veículo novo sem motorista',
};

export function isNotifiable(event: ActivityEvent): boolean {
  return NOTIFIABLE_TYPES.includes(event.type);
}

export function toNotification(event: ActivityEvent): Notification {
  return {
    id: event.id,
    type: event.type,
    tone: TONES[event.type] ?? 'attention',
    title: TITLES[event.type] ?? event.type,
    detail: describe(event),
    vehicleId: event.vehicleId,
    occurredAt: event.occurredAt,
  };
}

function describe(event: ActivityEvent): string {
  const plate = readText(event.payload.licensePlate) ?? 'placa não identificada';

  if (event.type === 'VEHICLE_REGISTERED') {
    return `${plate} • aguardando atribuição de motorista`;
  }

  const spotCode = readText(event.payload.spotCode);
  return spotCode ? `${plate} • vaga ${spotCode}` : plate;
}

function readText(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}
