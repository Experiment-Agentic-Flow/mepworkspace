import { UnitTypes } from './unit-definitions';
import { PropertyType } from '@hcworkspace/livecount/models/model'

export const PropertyTypeToUnitTypeMap: Record<PropertyType, UnitTypes | undefined> = {
  [PropertyType.LengthMeasure]: UnitTypes.Length,
  [PropertyType.AreaMeasure]: UnitTypes.Area,
  [PropertyType.VolumeMeasure]: UnitTypes.Volume,
  [PropertyType.MassMeasure]: undefined,
  [PropertyType.AngleMeasure]: undefined,
  [PropertyType.StringValue]: undefined,
  [PropertyType.IntValue]: undefined,
  [PropertyType.DoubleValue]: undefined,
  [PropertyType.DateTime]: undefined,
  [PropertyType.Logical]: undefined,
  [PropertyType.Boolean]: undefined,
  [PropertyType.Number]: undefined,
};
