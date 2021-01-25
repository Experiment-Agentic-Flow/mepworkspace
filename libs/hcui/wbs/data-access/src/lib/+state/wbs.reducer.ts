import { createReducer, on } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
import { WbsNode } from '../models/wbs-node.model';

export const wbsFeatureKey = 'workBreakdownStructures';

export interface WbsState {
  customerForest: string;
  wbsReferenceDataList: WbsReferenceData[];
  nodes: WbsNode[];
  createdNode: WbsNode;
}

export interface WbsPartialState {
  readonly [wbsFeatureKey]: WbsState;
}

export const initialState: WbsState = {
  customerForest: undefined,
  wbsReferenceDataList: null,
  nodes: [],
  createdNode: null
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
  on(WbsActions.prepareNodeCreation, (state) => ({
    ...state,
    createdNode: null
  })),
  on(WbsActions.createNode, (state) => ({
    ...state,
    createdNode: null
  })),
  on(WbsActions.createNodeSuccess, (state, action) => ({
    ...state,
    nodes: [...state.nodes, action.node],
    createdNode: action.node,
  })),
  on(WbsActions.wbsError, (state) => ({
    ...state,
    createdNode: null
  }))
);
