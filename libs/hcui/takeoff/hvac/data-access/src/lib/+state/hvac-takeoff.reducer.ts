import { createReducer, on } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';

export const HVAC_TAKEOFF_FEATURE_KEY = 'hvacTakeoff';

export interface HvacTakeoffState {
    catalog: string | undefined;
}

export const initialState: HvacTakeoffState = {
    catalog: undefined
};

export interface HvacTakeoffPartialState {
  readonly [HVAC_TAKEOFF_FEATURE_KEY]: HvacTakeoffState;
}

export const hvacTakeoffReducer = createReducer(
  initialState,
  on(HvacTakeoffAction.contentSelected, (state, action) => ({
    ...state,
    catalog: action.catalog
  }))
);
