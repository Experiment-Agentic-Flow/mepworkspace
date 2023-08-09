import { createReducer, on } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';

export const HVAC_TAKEOFF_FEATURE_KEY = 'hvacTakeoff';

export interface HvacTakeoffState {
    contentItem: ContentItem | undefined;
}

export const initialState: HvacTakeoffState = {
    contentItem: undefined
};

export interface HvacTakeoffPartialState {
  readonly [HVAC_TAKEOFF_FEATURE_KEY]: HvacTakeoffState;
}

export const hvacTakeoffReducer = createReducer(
  initialState,
  on(HvacTakeoffAction.contentSelected, (state, action) => ({
    ...state,
    contentItem: action.contentItem
  }))
);
