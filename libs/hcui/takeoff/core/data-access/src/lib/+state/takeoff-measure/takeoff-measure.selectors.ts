import { createSelector } from '@ngrx/store';
import { CoreTakeoffState, getCoreTakeoffState } from '../core-takeoff.reducer';
import { TakeoffMeasureState } from './takeoff-measure.reducer';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';
import { get } from 'jquery';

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

export const getIsInLinkingMode = createSelector(
  getTakeoffMeasureState,
  (state: TakeoffMeasureState) => state.isInLinkingMode
);

export const getIsMeasureNotEditable = createSelector(
  getIsTakeoffMeasureReadOnly,
  getIsInEditMode,
  getIsInLinkingMode,
  (isTakeoffMeasureReadOnly: boolean, isInEditMode: boolean, isInLinkingMode: boolean) => {
    if (isTakeoffMeasureReadOnly === true){
      return isInEditMode === true || isInLinkingMode === true;
    }
    return false;
  });
