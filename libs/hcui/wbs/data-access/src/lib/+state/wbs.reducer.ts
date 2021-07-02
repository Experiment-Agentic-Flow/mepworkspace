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
  activeNodes: WbsNode[];
  deletedNodes: WbsNode[];
  nodesLoaded: boolean;
  lastCreatedNode: WbsNode;
  additionalTreesToCreate: string[];
  lastUsedNode: WbsNode;
  isManageWbsSliderOpened: boolean;
  isWbsUpdateInProgress: boolean;
}

export interface WbsPartialState {
  readonly [WBS_FEATURE_KEY]: WbsState;
}

export const initialState: WbsState = {
  customerForest: undefined,
  customerTrees: [],
  wbsReferenceDataList: null,
  activeNodes: [],
  deletedNodes: [],
  nodesLoaded: false,
  lastCreatedNode: null,
  additionalTreesToCreate: [],
  lastUsedNode: null,
  isManageWbsSliderOpened: false,
  isWbsUpdateInProgress: false,
};

export const reducer = createReducer(
  initialState,
  on(WbsActions.createCustomerForestWbsSuccess, (state, action) => ({
    ...state,
    customerForest: action.wbsTreeResponse.forestId,
    customerTrees: [...state.customerTrees, action.wbsTreeResponse],
    additionalTreesToCreate: [...state.additionalTreesToCreate, ...action.additionalTreesToCreate],
  })),
  on(WbsActions.loadWbsReferenceDataSuccess, (state, action) => ({
    ...state,
    wbsReferenceDataList: action.payload,
  })),
  on(WbsActions.setCustomerForest, (state, action) => ({
    ...state,
    customerForest: action.forestId,
  })),
  on(WbsActions.loadNodes, (state) => ({
    ...state,
    nodesLoaded: false,
    activeNodes: [],
    deletedNodes: [],
  })),
  on(WbsActions.loadNodesSuccess, (state, action) => {
    const activeNodes = action.payload.filter((node) => node.deleted == null || node.deleted === false);
    const deletedNodes = action.payload.filter((node) => node.deleted === true);
    return {
      ...state,
      nodesLoaded: true,
      activeNodes: activeNodes,
      deletedNodes: deletedNodes,
    };
  }),
  on(WbsActions.prepareNodeCreation, (state) => ({
    ...state,
    lastCreatedNode: null,
  })),
  on(WbsActions.createNode, (state) => ({
    ...state,
    lastCreatedNode: null,
  })),
  on(WbsActions.createNodeSuccess, (state, action) => ({
    ...state,
    activeNodes: [...state.activeNodes, action.node],
    deletedNodes: state.deletedNodes.filter((node) => node.nodeName !== action.node.nodeName),
    lastCreatedNode: action.node,
    lastUsedNode: action.node,
  })),
  on(WbsActions.wbsError, (state) => ({
    ...state,
    lastCreatedNode: null,
  })),
  on(WbsActions.wbsSetupError, (state) => ({
    ...state,
    lastCreatedNode: null,
  })),
  on(WbsActions.createAdditionalTreesForForestSuccess, (state, action) => ({
    ...state,
    customerTrees: [...state.customerTrees, ...action.customerTrees],
  })),
  on(WbsActions.setCustomerTrees, (state, action) => ({
    ...state,
    customerTrees: [...state.customerTrees, ...action.customerTrees],
  })),
  on(WbsActions.checkForCustomerWbsForest, (state) => ({
    ...state,
    customerForest: null,
    customerTrees: [],
    additionalTreesToCreate: [],
  })),
  on(WbsActions.setLastUserWbsNode, (state, action) => ({
    ...state,
    lastUsedNode: action.lastUsedNode,
  })),
  on(WbsActions.resetLastUserWbsNode, (state) => ({
    ...state,
    lastUsedNode: null,
  })),

  on(WbsActions.setLastCreatedWbsNode, (state, action) => ({
    ...state,
    lastCreatedNode: action.lastCreatedNode,
  })),
  on(WbsActions.toggleManageWbsSlider, (state, action) => ({
    ...state,
    isManageWbsSliderOpened: action.isOpened,
  })),
  on(WbsActions.updateWbsForestAndTrees, (state, action) => ({
    ...state,
    customerForest: action.forestId,
    customerTrees: [...state.customerTrees, ...action.existingTrees],
    additionalTreesToCreate: [...state.additionalTreesToCreate, ...action.additionalTreeIdList],
  })),
  on(WbsActions.bulkUpdateNodes, (state) => ({
    ...state,
    isWbsUpdateInProgress: true,
  })),
  on(WbsActions.bulkUpdateNodesSuccess, (state, action) => {
    const oldActiveNodes = [...state.activeNodes];
    const activatedNodes = action.nodes.filter((node) => node.deleted === false);
    const actualActivatedNodes = oldActiveNodes.filter((node) => !action.nodes.some((updatedNode) => updatedNode.id === node.id));
    actualActivatedNodes.push(...activatedNodes);

    const oldDeletedNodes = [...state.deletedNodes];
    const deletedNodes = action.nodes.filter((node) => node.deleted === true);
    const actualDeletedNodes = oldDeletedNodes.filter((node) => !action.nodes.some((updatedNode) => updatedNode.id === node.id));
    actualDeletedNodes.push(...deletedNodes);

    return {
      ...state,
      activeNodes: actualActivatedNodes,
      deletedNodes: actualDeletedNodes,
      isManageWbsSliderOpened: false,
      isWbsUpdateInProgress: false,
    };
  })
);

export function wbsReducer(state: WbsState | undefined, action: Action) {
  return reducer(state, action);
}
