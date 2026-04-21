import { createReducer, on } from '@ngrx/store';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';

export interface TakeoffContextState extends TakeoffContext {}

export const initialStatusState: TakeoffContextState = {
  isTwoStageCommit: false,
  isLinkedMeasureCommitted: false,
};

export const takeoffContextReducer = createReducer<TakeoffContextState>(
  initialStatusState,
  on(CoreTakeoffAction.contentLoading, (state, action) => ({
    ...state,
    isTwoStageCommit: action.isTwoStageCommit,
    isLinkedMeasureCommitted: false,
  })),
  on(CoreTakeoffAction.commitTakeoff, (state) => ({
    // When receiving external commit we are dealing with the linked measure as committed
    ...state,
    isLinkedMeasureCommitted: true,
  })),
  on(TakeoffMeasureAction.countCleared, TakeoffMeasureAction.lengthCleared, (state) => ({
    // When quantity is cleared, we can consider the linked measure as not committed anymore
    ...state,
    isLinkedMeasureCommitted: false,
  }))
);
