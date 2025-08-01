import { PropertyType } from '@hcworkspace/livecount/models/model';
import { IMPERIAL_UNITS, METRIC_UNITS } from '../constants/unit.constants';

export function getCovertedPropertyValue(propertyType: PropertyType, value: number, isMetricJob: boolean): number {
  // Early return for invalid values
  if (value == null || isNaN(value)) return 0;

  // Directly handle the conversion based on property type and measurement system
  switch (propertyType) {
    case PropertyType.LengthMeasure:
      // For length: mm -> m or mm -> ft
      const meters = value / 1000; // Convert from mm to m
      return isMetricJob ? meters : meters * 3.28084; // m to ft if imperial

    case PropertyType.AreaMeasure:
      // For area: m² -> ft²
      return isMetricJob ? value : value * 10.7639;

    case PropertyType.VolumeMeasure:
      // For volume: m³ -> ft³
      return isMetricJob ? value : value * 35.3147;

    default:
      // For other property types, no conversion needed
      return value;
  }
}

export function getUnitForPropertyType(propertyType: PropertyType, isMetricJob: boolean): string {
  switch (propertyType) {
    case PropertyType.LengthMeasure:
      return isMetricJob ? METRIC_UNITS.length : IMPERIAL_UNITS.length;
    case PropertyType.AreaMeasure:
      return isMetricJob ? METRIC_UNITS.area : IMPERIAL_UNITS.area;
    case PropertyType.VolumeMeasure:
      return isMetricJob ? METRIC_UNITS.volume : IMPERIAL_UNITS.volume;
    default:
      return '';
  }
}
