import { createReducer, on } from '@ngrx/store';
import * as WbsActions from './wbs.actions';
export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  customerHasWbsForest: boolean;
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  customerHasWbsForest: false
};

export const reducer = createReducer(
  initialState,
  on(WbsActions.createCustomerForestWbsSuccess, (state, action) => ({
    ...state,
    customerHasWbsForest: true
  }))
);
