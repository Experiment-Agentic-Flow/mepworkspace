import { createReducer, on } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';

export const HVAC_TAKEOFF_FEATURE_KEY = 'hvacTakeoff';

export interface HvacTakeoffState {
    contentCatalog: string | undefined;
}

export const initialState: HvacTakeoffState = {
    contentCatalog: undefined
};

export interface HvacTakeoffPartialState {
  readonly [HVAC_TAKEOFF_FEATURE_KEY]: HvacTakeoffState;
}

export const hvacTakeoffReducer = createReducer(
  initialState,
  on(HvacTakeoffAction.contentSelected, (state, action) => ({
    ...state,
    contentCatalog: action.content.catalog
  }))
);
