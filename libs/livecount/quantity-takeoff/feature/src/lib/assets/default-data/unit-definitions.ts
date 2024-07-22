import { MeasurementSystem } from "@hcworkspace/shared/estimating/estimates/model";

export enum UnitTypes {
    "Count" = "Count",
    "Length" = "Length",
    "Area" = "Area",
    "Volume" = "Volume",
}

export const UnitDefinitions = {
    [UnitTypes.Length]: {
      [MeasurementSystem.UsScale]: 'ft',
      [MeasurementSystem.MetricScale]: 'm',
    },
    [UnitTypes.Area]: {
      [MeasurementSystem.UsScale]: 'ft²',
      [MeasurementSystem.MetricScale]: 'm²',
    },
    [UnitTypes.Volume]: {
      [MeasurementSystem.UsScale]: 'ft³',
      [MeasurementSystem.MetricScale]: 'm³',
    },
  };