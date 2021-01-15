import { createReducer, on } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
import { WbsNode } from '@hcworkspace/hcui/shared/ui';

export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  customerForest: string;
  customerReferenceTreeId: string;
  wbsReferenceDataList: WbsReferenceData[];
  nodes: WbsNode[];
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  customerForest: undefined,
  customerReferenceTreeId: undefined,
  wbsReferenceDataList: null,
  nodes: []
};

export const reducer = createReducer(
  initialState,
  on(WbsActions.createCustomerForestWbsSuccess, (state, action) => ({
    ...state,
    customerForest: action.wbsTreeResponse.forestId
  })),
  on(WbsActions.loadWbsReferenceDataSuccess, (state, action) => ({
    ...state,
    wbsReferenceDataList: action.payload
  })),
  on(WbsActions.checkforCustomerWbsForest, (state, action) => ({
    ...state,
    customerReferenceTreeId: action.referenceTreeId
  })),
  on(WbsActions.customerHasWbsForest, (state, action) => ({
    ...state,
    customerForest: action.forestId
  })),
  on(WbsActions.loadNodes, (state) => ({
    ...state,
    nodes: []
  })),
  on(WbsActions.loadNodesSuccess, (state, action) => ({
    ...state,
    nodes: action.payload
  }))
);
