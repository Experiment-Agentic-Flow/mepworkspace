import { UnitOfMeasure } from '@hcworkspace/data-models/estimate-models';

export const defaultKnownLength = {
  value: 0,
  uom: {
    id: '57868145abcf3357ba547073',
    name: 'Feet',
    abbreviation: 'ft',
    isMetric: false,
  },
} as CalibrationKnownLength;

export interface CalibrationKnownLength {
  value: number;
  uom: UnitOfMeasure;
}

export const SCALE_TO_BE_CALIBRATED_ID = 'toBeCalibrated';
