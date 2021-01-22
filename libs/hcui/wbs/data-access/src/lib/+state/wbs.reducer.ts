import { createReducer, on } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
import { WbsNode } from '../models/wbs-node.model';

export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  customerForest: string;
  wbsReferenceDataList: WbsReferenceData[];
  nodes: WbsNode[];
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  customerForest: undefined,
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
  on(WbsActions.setCustomerForest, (state, action) => ({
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
  })),
  on(WbsActions.createNodeForEstimateLineItemSuccess, (state, action) =>({
    ...state,
    nodes: [...state.nodes, action.type]
  }))
);
