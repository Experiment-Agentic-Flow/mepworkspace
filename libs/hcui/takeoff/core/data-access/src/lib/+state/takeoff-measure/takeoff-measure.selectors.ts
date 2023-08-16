import { createSelector } from '@ngrx/store';
import { CoreTakeoffState, getSharedTakeoffState } from '../core-takeoff.reducer';
import { TakeoffMeasureState } from './takeoff-measure.reducer';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';

export const getTakeoffMeasureState = createSelector(
  getSharedTakeoffState,
  (state: CoreTakeoffState) => state.measure
);

export const getIsTakeoffMeasureTypeReadOnly = createSelector(
  getTakeoffMeasureState,
  (state: TakeoffMeasureState) => state.isTakeoffMeasureTypeReadOnly
);

export const getTakeoffMeasureDetails = createSelector(getTakeoffMeasureState, (state: TakeoffMeasureState) => {
  const { isTakeoffMeasureTypeReadOnly, ...measureDetail } = state;
  return measureDetail as TakeoffMeasure;
});
