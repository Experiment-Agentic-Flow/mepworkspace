import { MeasurementSystem, getMeasurementSystem } from './measurement-system';

/**
 * Formats a millimeter value as a locale-aware length string.
 *
 * Imperial (en-US): converts mm to fractional feet and inches (nearest 1/8"),
 *   e.g. 384.175 → "1' 3 1/8""
 * Metric: displays in mm when < 1000, or m when >= 1000,
 *   e.g. 500 → "500 mm", 1500 → "1.5 m"
 *
 * @param mm   Value in millimeters
 * @param system  Measurement system to use (defaults to locale-detected system)
 */
export function formatLength(
  mm: number | undefined | null,
  system: MeasurementSystem = getMeasurementSystem()
): string {
  if (mm === undefined || mm === null) return '-';
  return system === MeasurementSystem.Imperial ? formatImperial(mm) : formatMetric(mm);
}

function formatMetric(mm: number): string {
  const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  if (mm < 1000) {
    return `${formatter.format(mm)} mm`;
  }
  return `${formatter.format(mm / 1000)} m`;
}

function formatImperial(mm: number): string {
  const totalInches = mm / 25.4;
  let feet = Math.floor(totalInches / 12);
  const remainingInches = totalInches - feet * 12;

  let eighths = Math.round(remainingInches * 8);
  if (eighths === 96) {
    // Rounding carried us to a full 12 inches — roll into feet
    feet += 1;
    eighths = 0;
  }

  const wholeInches = Math.floor(eighths / 8);
  const fractionalEighths = eighths % 8;
  const fractionStr = fractionalEighths > 0 ? ` ${simplifyFraction(fractionalEighths, 8)}` : '';
  const inchStr = wholeInches > 0 || fractionalEighths > 0 ? `${wholeInches}${fractionStr}"` : '';

  if (feet > 0 && inchStr) return `${feet}' ${inchStr}`;
  if (feet > 0) return `${feet}'`;
  return inchStr || '0"';
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function simplifyFraction(numerator: number, denominator: number): string {
  const divisor = gcd(numerator, denominator);
  return `${numerator / divisor}/${denominator / divisor}`;
}
