const PLATES = [
  'ABC-1234', 'XYZ-5678', 'DEF-9012', 'GHI-3456', 'JKL-7890',
  'MNO-2345', 'PQR-6789', 'STU-0123', 'VWX-4567', 'YZA-8901',
  'BCD-1357', 'EFG-2468', 'HIJ-3579', 'KLM-4680', 'NOP-5791',
  'QRS-6802', 'TUV-7913', 'WXY-8024', 'ZAB-9135', 'CDE-0246',
];

const DRIVERS = [
  'João Silva', 'Maria Santos', 'Pedro Costa', 'Ana Lima', 'Carlos Souza',
  'Fernanda Alves', 'Bruno Pereira', 'Juliana Rocha', 'Lucas Almeida', 'Patricia Mendes',
  'Rafael Castro', 'Camila Ribeiro', 'Tiago Oliveira', 'Beatriz Carvalho', 'Diego Martins',
];

const VEHICLE_MODELS = [
  'Honda Civic', 'Toyota Corolla', 'Volkswagen Jetta', 'Chevrolet Onix', 'Hyundai HB20',
  'Fiat Argo', 'Renault Kwid', 'Jeep Renegade', 'Nissan Versa', 'Ford Ka',
];

const VEHICLE_COLORS = ['Prata', 'Branco', 'Preto', 'Azul', 'Vermelho', 'Cinza', 'Bege'];

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

export function randomPlate(): string {
  return pickRandom(PLATES);
}

export function randomDriver(): string {
  return pickRandom(DRIVERS);
}

export function randomVehicleModel(): string {
  return pickRandom(VEHICLE_MODELS);
}

export function randomVehicleColor(): string {
  return pickRandom(VEHICLE_COLORS);
}

export function randomUuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
