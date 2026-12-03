const PLATE_MAX_LENGTH = 7;
const LEGACY_PLATE_PATTERN = /^[A-Z]{3}\d{4}$/;
const MERCOSUL_PLATE_PATTERN = /^[A-Z]{3}\d[A-Z]\d{2}$/;

export function normalizeLicensePlate(rawValue: string): string {
  return rawValue
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, PLATE_MAX_LENGTH);
}

export function isBrazilianLicensePlate(plate: string): boolean {
  return LEGACY_PLATE_PATTERN.test(plate) || MERCOSUL_PLATE_PATTERN.test(plate);
}
