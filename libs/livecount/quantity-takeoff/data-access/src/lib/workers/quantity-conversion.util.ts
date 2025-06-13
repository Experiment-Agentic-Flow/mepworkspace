/**
 * Utility for converting quantity values between metric and imperial units.
 * Supports Length (mm <-> m <-> ft), Area (m2 <-> ft2), and Volume (m3 <-> ft3).
 */

export type MeasureType = 'Length' | 'Area' | 'Volume';

export interface QuantityConversionOptions {
  value: number;
  fromUnit: string;
  toUnit: string;
  measureType: MeasureType;
}

/**
 * Converts a quantity value from one unit to another based on measure type.
 * Supported conversions:
 * - Length: mm <-> m <-> ft
 * - Area: m2 <-> ft2
 * - Volume: m3 <-> ft3
 */
export function convertQuantityValue(options: QuantityConversionOptions): number {
  const { value, fromUnit, toUnit, measureType } = options;

  if (value == null || isNaN(value)) return 0;

  // Length conversions
  if (measureType === 'Length') {
    // Convert from mm to meters
    let meters: number;
    if (fromUnit === 'mm') {
      meters = value / 1000;
    } else if (fromUnit === 'm') {
      meters = value;
    } else if (fromUnit === 'ft') {
      meters = value * 0.3048;
    } else {
      meters = value; // fallback, assume meters
    }

    if (toUnit === 'm') {
      return meters;
    } else if (toUnit === 'ft') {
      return meters / 0.3048;
    }
    return meters; // fallback
  }

  // Area conversions
  if (measureType === 'Area') {
    let m2: number;
    if (fromUnit === 'm2') {
      m2 = value;
    } else if (fromUnit === 'ft2') {
      m2 = value * 0.092903;
    } else {
      m2 = value; // fallback, assume m2
    }

    if (toUnit === 'm2') {
      return m2;
    } else if (toUnit === 'ft2') {
      return m2 / 0.092903;
    }
    return m2;
  }

  // Volume conversions
  if (measureType === 'Volume') {
    let m3: number;
    if (fromUnit === 'm3') {
      m3 = value;
    } else if (fromUnit === 'ft3') {
      m3 = value * 0.0283168;
    } else {
      m3 = value; // fallback, assume m3
    }

    if (toUnit === 'm3') {
      return m3;
    } else if (toUnit === 'ft3') {
      return m3 / 0.0283168;
    }
    return m3;
  }

  // If measureType is not recognized, return original value
  return value;
}