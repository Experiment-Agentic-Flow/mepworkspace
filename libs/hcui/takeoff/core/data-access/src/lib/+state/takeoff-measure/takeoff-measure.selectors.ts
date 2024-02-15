import { createSelector } from '@ngrx/store';
import { CoreTakeoffState, getCoreTakeoffState } from '../core-takeoff.reducer';
import { TakeoffMeasureState } from './takeoff-measure.reducer';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';

export const getTakeoffMeasureState = createSelector(
  getCoreTakeoffState,
  (state: CoreTakeoffState) => state.measure
);

export const getIsTakeoffMeasureReadOnly = createSelector(
  getTakeoffMeasureState,
  (state: TakeoffMeasureState) => state.isTakeoffMeasureReadOnly
);

export const getTakeoffMeasureDetails = createSelector(getTakeoffMeasureState, (state: TakeoffMeasureState) => {
  const { isTakeoffMeasureReadOnly: isTakeoffMeasureReadOnly, ...measureDetail } = state;
  return measureDetail as TakeoffMeasure;
});

export const getIsInEditMode = createSelector(
  getTakeoffMeasureState,
  (state: TakeoffMeasureState) => state.isInEditMode
);

export const getIsMeasureNotEditable = createSelector(
  getTakeoffMeasureState,
  (state: TakeoffMeasureState) => state.isTakeoffMeasureReadOnly && (state.isInEditMode || state.isInLinkingMode));
