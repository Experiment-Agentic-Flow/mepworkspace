import { createReducer, on } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  customerHasWbsForest: boolean;
  wbsReferenceDataList: WbsReferenceData[];
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  customerHasWbsForest: false,
  wbsReferenceDataList: null
};

export const reducer = createReducer(
  initialState,
  on(WbsActions.createCustomerForestWbsSuccess, (state, action) => ({
    ...state,
    customerHasWbsForest: true
  })),

  on(WbsActions.loadWbsReferenceDataSuccess, (state, action) => ({
    ...state,
    wbsReferenceDataList: action.payload
  }))
);
