import { HvacTakeoffDetail } from '@hcworkspace/hcui/takeoff/hvac-takeoff/model';
import { createReducer, on } from '@ngrx/store';
import * as HvacTakeoffActions from './hvac-takeoff.actions';
import { SharedTakeoffActions } from '@hcworkspace/hcui/takeoff/shared/data-access';
import cloneDeep from 'lodash/cloneDeep';

export const HVAC_TAKEOFF_FEATURE_KEY = 'hvacTakeoff';

export interface HvacTakeoffState {
  hvacTakeoff: HvacTakeoffDetail | undefined;
  isLoaded: boolean;
}

export const initialState: HvacTakeoffState = {
  hvacTakeoff: undefined,
  isLoaded: false
};

export interface HvacTakeoffPartialState {
  readonly [HVAC_TAKEOFF_FEATURE_KEY]: HvacTakeoffState;
}

export const hvacTakeoffReducer = createReducer(
  initialState,
  on(HvacTakeoffActions.takeoffDetailsLoaded, (state, action) => ({
    ...state,
    hvacTakeoff: cloneDeep(action.details),
    isLoaded: true
  })),
  on(HvacTakeoffActions.takeoffDetailsUpdated, (state, action) => ({
    ...state,
    hvacTakeoff: cloneDeep(action.hvacTakeoff),
  })),
  on(HvacTakeoffActions.takeoffPanelClosed,  (state) => ({
    ...state,
    hvacTakeoff: undefined,
    isLoaded: false
  })),
  on(SharedTakeoffActions.takeoffCancelled, (state, action) => ({
    ...initialState
  }))
);
