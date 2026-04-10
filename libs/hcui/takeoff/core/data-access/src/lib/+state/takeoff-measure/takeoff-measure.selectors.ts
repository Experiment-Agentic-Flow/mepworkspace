import { createSelector } from '@ngrx/store';
import { CoreTakeoffState, getCoreTakeoffState } from '../core-takeoff.reducer';
import { TakeoffMeasureState } from './takeoff-measure.reducer';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';
import { get } from 'jquery';

export const getTakeoffMeasureState = createSelector(
  getCoreTakeoffState,
  (state: CoreTakeoffState) => state.measure
);

export const getIsTakeoffMeasureLinked = createSelector(
  getTakeoffMeasureState,
  (state: TakeoffMeasureState) => state.isLinked
);

export const getTakeoffMeasureDetails = createSelector(getTakeoffMeasureState, (state: TakeoffMeasureState) => {
  const { ...measureDetail } = state;
  return measureDetail as TakeoffMeasure;
});

export const getIsLinkedMeasureCommitted = createSelector(
  getCoreTakeoffState,
  (state: CoreTakeoffState) => state.context.isLinkedMeasureCommitted
);