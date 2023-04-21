import { createSelector } from '@ngrx/store';
import { SharedTakeoffState, getSharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffMeasureState } from './takeoff-measure.reducer';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/shared/model';

export const getTakeoffMeasureState = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.measure
);

export const getIsTakeoffMeasureTypeReadOnly = createSelector(
  getTakeoffMeasureState,
  (state: TakeoffMeasureState) => state.isTakeoffMeasureTypeReadOnly
);

export const getTakeoffMeasureDetails = createSelector(getTakeoffMeasureState, (state: TakeoffMeasureState) => {
    const { isTakeoffMeasureTypeReadOnly, ...measureDetail } = state
    return measureDetail as TakeoffMeasure;
});