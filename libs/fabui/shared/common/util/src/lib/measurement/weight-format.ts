import { getMeasurementSystem, MeasurementSystem } from './measurement-system';

const KG_TO_LB = 2.20462262185;

const WEIGHT_FORMAT_OPTIONS: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

/**
 * Formats a kilogram value as a locale-aware weight string.
 *
 * Imperial (en-US): converts kg to pounds (lb), e.g. 1 → "2.20 lb"
 * Metric: displays value in kg, e.g. 1.5 → "1.50 kg"
 *
 * @param kg    Value in kilograms
 * @param system  Measurement system to use (defaults to locale-detected system)
 */
export function formatWeight(
  kg: number | undefined | null,
  system: MeasurementSystem = getMeasurementSystem()
): string {
  if (kg === undefined || kg === null) return '-';
  if (system === MeasurementSystem.Imperial) {
    return `${(kg * KG_TO_LB).toLocaleString('en-US', WEIGHT_FORMAT_OPTIONS)} lb`;
  }
  return `${kg.toLocaleString('en-US', WEIGHT_FORMAT_OPTIONS)} kg`;
}
