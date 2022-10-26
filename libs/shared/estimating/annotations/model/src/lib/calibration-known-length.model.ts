import { UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';

export const defaultKnownLength: CalibrationKnownLength = {
  value: 0,
  uom: {
    id: '57868145abcf3357ba547073',
    name: 'Feet',
    abbreviation: 'ft',
    isMetric: false,
  },
};

export interface CalibrationKnownLength {
  value: number;
  uom: UnitOfMeasure;
}

export const SCALE_TO_BE_CALIBRATED_ID = 'toBeCalibrated';
