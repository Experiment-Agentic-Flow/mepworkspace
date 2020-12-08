import { createReducer, on } from '@ngrx/store';
import * as WbsActions from './wbs.actions';
export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  isCustomerWbsForestCreated: boolean;
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  isCustomerWbsForestCreated: false
};

export const reducer = createReducer(
  initialState,
  on(WbsActions.createCustomerWbsForest, (state, action) => ({
    ...state
  })),
  on(WbsActions.createCustomerForestWbsSuccess, (state, action) => ({
    ...state,
    isCustomerWbsForestCreated: true
  }))
);
