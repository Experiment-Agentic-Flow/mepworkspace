import { createReducer, on } from '@ngrx/store';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  customerTreeConfiguration: WbsTreeResponse;
  isCustomerWbsForestCreated: boolean;
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  customerTreeConfiguration: null,
  isCustomerWbsForestCreated: false
};

export const reducer = createReducer(
  initialState,
  on(WbsActions.createCustomerForest, (state, action) => ({
    ...state
  })),
  on(WbsActions.createCustomerForestSuccess, (state, action) => ({
    ...state,
    customerTreeConfiguration: action.payload,
    isCustomerWbsForestCreated: true
  }))
);
