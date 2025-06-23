/**
 * Utility for converting quantity values between metric and imperial units.
 * Supports Length (mm <-> m <-> ft), Area (m2 <-> ft2), and Volume (m3 <-> ft3).
 */

import { PropertyType } from '@hcworkspace/livecount/models/model';

export interface QuantityConversionOptions {
  value: number;
  toUnit: string;
  measureType: PropertyType;
}

/**
 * Converts a quantity value from one unit to another based on measure type.
 * Supported conversions:
 * - Length: mm <-> m <-> ft
 * - Area: m2 <-> ft2
 * - Volume: m3 <-> ft3
 */
export function convertQuantityValue(options: QuantityConversionOptions): number {
  console.log('convertQuantityValue', options);
  const { value, toUnit, measureType } = options;

  if (value == null || isNaN(value)) return 0;

  // Length conversions
  if (measureType === PropertyType.LengthMeasure) {
    // Convert from mm to meters
    let meters: number = value / 1000;

    if (toUnit === 'm') {
      return meters;
    } else if (toUnit === 'ft') {
      return meters * 3.28084;
    }
    return meters;
  }

  // Area conversions
  if (measureType === PropertyType.AreaMeasure) {
    let m2: number = value;

    if (toUnit === 'm2') {
      return m2;
    } else if (toUnit === 'ft2') {
      return m2 * 10.76391041671;
    }
    return m2;
  }

  // Volume conversions
  if (measureType === PropertyType.VolumeMeasure) {
    let m3: number = value;

    if (toUnit === 'm3') {
      return m3;
    } else if (toUnit === 'ft3') {
      return m3 * 35.3147;
    }
    return m3;
  }
  console.log(
    'convertQuantityValue - unrecognized measureType',
    measureType,
    'value',
    value,
    'toUnit',
    toUnit
  );
  // If measureType is not recognized, return original value
  return value;
}
