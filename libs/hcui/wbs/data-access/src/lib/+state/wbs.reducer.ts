import { Action, createReducer, on } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';

export const WBS_FEATURE_KEY = 'workBreakdownStructures';

export interface WbsState {
  customerForest: string;
  customerTrees: WbsTreeResponse[];
  wbsReferenceDataList: WbsReferenceData[];
  nodes: WbsNode[];
  nodesLoaded: boolean;
  lastCreatedNode: WbsNode;
  additionalTreesToCreate: string[];
  lastUsedNode: WbsNode;
  isManageWbsSliderOpened: boolean;
  isManageUpdateInProgress: boolean;
}

export interface WbsPartialState {
  readonly [WBS_FEATURE_KEY]: WbsState;
}

export const initialState: WbsState = {
  customerForest: undefined,
  customerTrees: [],
  wbsReferenceDataList: null,
  nodes: [],
  nodesLoaded: false,
  lastCreatedNode: null,
  additionalTreesToCreate: [],
  lastUsedNode: null,
  isManageWbsSliderOpened: false,
  isManageUpdateInProgress: false
};

export const reducer = createReducer(
  initialState,
  on(WbsActions.createCustomerForestWbsSuccess, (state, action) => ({
    ...state,
    customerForest: action.wbsTreeResponse.forestId,
    customerTrees: [...state.customerTrees, action.wbsTreeResponse],
    additionalTreesToCreate: [...state.additionalTreesToCreate, ...action.additionalTreesToCreate]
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
    nodesLoaded: false,
    nodes: []
  })),
  on(WbsActions.loadNodesSuccess, (state, action) => ({
    ...state,
    nodesLoaded: true,
    nodes: action.payload
  })),
  on(WbsActions.prepareNodeCreation, (state) => ({
    ...state,
    lastCreatedNode: null
  })),
  on(WbsActions.createNode, (state) => ({
    ...state,
    lastCreatedNode: null
  })),
  on(WbsActions.createNodeSuccess, (state, action) => ({
    ...state,
    nodes: [...state.nodes, action.node],
    lastCreatedNode: action.node,
    lastUsedNode: action.node
  })),
  on(WbsActions.wbsError, (state) => ({
    ...state,
    lastCreatedNode: null
  })),
  on(WbsActions.wbsSetupError, (state) => ({
    ...state,
    lastCreatedNode: null
  })),
  on(WbsActions.createAdditionalTreesForForestSuccess, (state, action) => ({
    ...state,
    customerTrees: [...state.customerTrees, ...action.customerTrees]
  })),
  on(WbsActions.setCustomerTrees, (state, action) => ({
    ...state,
    customerTrees: [...state.customerTrees, ...action.customerTrees]
  })),
  on(WbsActions.checkForCustomerWbsForest, (state) => ({
    ...state,
    customerForest: null,
    customerTrees: [],
    additionalTreesToCreate: []
  })),
  on(WbsActions.setLastUserWbsNode, (state, action) => ({
    ...state,
    lastUsedNode: action.lastUsedNode
  })),
  on(WbsActions.resetLastUserWbsNode, (state) => ({
    ...state,
    lastUsedNode: null
  })),
  on(WbsActions.toggleManageWbsSlider, (state, action) => ({
    ...state,
    isManageWbsSliderOpened: action.isOpened
  })),
  on(WbsActions.updateWbsForestAndTrees, (state, action) => ({
    ...state,
    customerForest: action.forestId,
    customerTrees: [...state.customerTrees, ...action.existingTrees],
    additionalTreesToCreate: [...state.additionalTreesToCreate, ...action.additionalTreeIdList]
  })),
  on(WbsActions.bulkUpdateNodes, (state) => ({
    ...state,
    isManageUpdateInProgress: true
  })),
  on(WbsActions.bulkUpdateNodesSuccess, (state, action) => {
    let oldNodes = [...state.nodes];
    let activatedNodes = action.nodes.filter(node => node.deleted === false);
    let actualNodes = oldNodes.filter(node => !action.nodes.find(updatedNode => (updatedNode.id === node.id)));
    actualNodes.push(...activatedNodes);

    return {
      ...state,
      nodes: actualNodes,
      isManageWbsSliderOpened: false,
      isManageUpdateInProgress: false
    };
  })
);

export function wbsReducer(state: WbsState | undefined, action: Action) {
  return reducer(state, action);
}
