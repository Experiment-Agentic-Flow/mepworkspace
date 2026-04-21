import { createSelector } from '@ngrx/store';
import { CoreTakeoffState, getCoreTakeoffState } from '../core-takeoff.reducer';
import { TakeoffContextState } from './takeoff-context.reducer';

export const getTakeoffContext = createSelector(
  getCoreTakeoffState,
  (state: CoreTakeoffState) => state.context
);

export const getIsLinkedMeasureCommitted = createSelector(
  getTakeoffContext,
  (state: TakeoffContextState) => state.isLinkedMeasureCommitted
);

export const getIsTwoStageCommit = createSelector(
  getTakeoffContext,
  (state: TakeoffContextState) => state.isTwoStageCommit
);