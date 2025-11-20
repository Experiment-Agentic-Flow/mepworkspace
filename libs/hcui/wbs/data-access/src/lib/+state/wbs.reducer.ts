import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import * as WbsActions from './wbs.actions';
import { HcuiWbsEvents } from '@hcworkspace/hcui/wbs/api';

export const WBS_FEATURE_KEY = 'workBreakdownStructures';

export interface WbsState {
  customerForest: string;
  customerTrees: WbsTreeResponse[];
  wbsReferenceDataList: WbsReferenceData[];
  activeNodes: WbsNode[];
  deletedNodes: WbsNode[];
  nodesLoaded: boolean;
  suggestedTags: WbsNodeExtended[];
  selectedTags: WbsNodeExtended[];
  //This property is populated only when an estimate line item is created
  lastCreatedNode: WbsNode;
  additionalTreesToCreate: { treeId: string; treeName: string }[];
  isWbsUpdateInProgress: boolean;
  defaultNodeCopies: WbsNode[]; //this list contains both deleted and active default node copies
  selectedCategory: { id: string; name: string; treeName: string; forestId: string; industry: Industry };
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
  suggestedTags: [],
  selectedTags: [],
  lastCreatedNode: null,
  additionalTreesToCreate: [],
  isWbsUpdateInProgress: false,
  defaultNodeCopies: [],
  selectedCategory: undefined,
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
    suggestedTags: [],
    selectedTags: [],
    activeNodes: [],
    deletedNodes: [],
  })),
  on(WbsActions.setSuggestedTags, (state, action) => ({
    ...state,
    suggestedTags: cloneDeep(action.wbsNodesExtended),
  })),
  on(WbsActions.setSelectedTags, (state, action) => ({
    ...state,
    selectedTags: cloneDeep(action.wbsNodesExtended),
  })),
  on(WbsActions.loadNodesSuccess, (state, action) => {
    //activeNodes contains only customer nodes and default nodes that have not been copied and marked as deleted
    const activeNodes = action.tags.filter(
      (node) => (node.deleted == null || node.deleted === false) && node.isDefaultNodeCopy === false
    );

    //deletedNodes contains only customer nodes and default nodes that have not been copied but marked as deleted
    const deletedNodes = action.tags.filter((node) => node.deleted === true && node.isDefaultNodeCopy === false);

    //defaultNodeCopies contains only default nodes that have been copied (both deleted and active)
    const defaultNodeCopies = action.tags.filter((node) => node.isDefaultNodeCopy === true);

    return {
      ...state,
      nodesLoaded: true,
      activeNodes: activeNodes,
      deletedNodes: deletedNodes,
      defaultNodeCopies: defaultNodeCopies,
    };
  }),
  on(WbsActions.createNode, (state) => ({
    ...state,
    lastCreatedNode: null,
  })),
  on(WbsActions.createNodeSuccess, (state, action) => {
    const reactivatedNodeByCategory: WbsNode = state.deletedNodes.find(
      (node) => node.nodeName === action.node.nodeName && node.treeId === action.node.treeId
    );

    return {
      ...state,
      activeNodes: [...state.activeNodes, action.node],
      deletedNodes: state.deletedNodes.filter((node) => node.id !== reactivatedNodeByCategory?.id),
      lastCreatedNode: action.node,
    };
  }),
  on(WbsActions.wbsError, WbsActions.bulkUpdateNodesFailure, (state) => ({
    ...state,
    lastCreatedNode: null,
  })),
  on(WbsActions.wbsSetupError, (state) => ({
    ...state,
    lastCreatedNode: null,
  })),
  on(WbsActions.createAdditionalTreesForForest, (state, action) => ({
    ...state,
    customerTrees: action.existingTrees != null ? [...action.existingTrees] : [...state.customerTrees],
  })),
  on(HcuiWbsEvents.createAdditionalTreesForForestSuccess, (state, action) => ({
    ...state,
    customerTrees: [...state.customerTrees, ...action.customerTrees],
  })),
  on(HcuiWbsEvents.setCustomerTrees, (state, action) => ({
    ...state,
    customerTrees: [...state.customerTrees, ...action.customerTrees],
  })),
  on(WbsActions.checkForCustomerWbsForest, (state) => ({
    ...state,
    customerForest: null,
    customerTrees: [],
    additionalTreesToCreate: [],
  })),
  on(WbsActions.checkAdditionalTreesForForest, (state, action) => ({
    ...state,
    customerForest: action.forestId,
    customerTrees: [...state.customerTrees, ...action.existingTrees],
    additionalTreesToCreate: [...state.additionalTreesToCreate, ...action.additionalTreeIdNameList],
  })),
  on(WbsActions.bulkUpdateNodes, (state) => ({
    ...state,
    isWbsUpdateInProgress: true,
  })),
  //Add or update multiple nodes for the active nodes, deleted nodes and default node copies lists in state
  //The steps to update the active nodes, deleted nodes and default node copies are:
  //1. clone the current list in state and store it as an old version of the list;
  //2. select the active/delete/default-copy nodes which were updated from the action payload;
  //3. select all nodes from the state which were not updated with the current action;
  //4. concatenate the updated nodes list with the non-updated list;
  //5. set the new list of nodes in state.
  on(WbsActions.bulkUpdateNodesSuccess, WbsActions.bulkUpdateDefaultNodesSuccess, (state, action) => {
    //replace the updated node that is an active node in state.activeNodes
    //the node doesn't have to be a copy of a default node
    const oldActiveNodes = cloneDeep(state.activeNodes);
    const activatedNodes = action.nodes.filter(
      (node) => node.deleted === false && (node.isDefaultNodeCopy == null || node.isDefaultNodeCopy === false)
    );
    const actualActivatedNodes = oldActiveNodes.filter(
      (node) =>
        !action.nodes.some(
          (updatedNode) =>
            updatedNode.id === node.id && (node.isDefaultNodeCopy == null || updatedNode.isDefaultNodeCopy === false)
        )
    );
    actualActivatedNodes.push(...activatedNodes);

    //replace the updated node that is a deleted node in state.deletedNodes
    //the node doesn't have to be a copy of a default node
    const oldDeletedNodes = cloneDeep(state.deletedNodes);
    const deletedNodes = action.nodes.filter(
      (node) => node.deleted === true && (node.isDefaultNodeCopy == null || node.isDefaultNodeCopy === false)
    );
    const actualDeletedNodes = oldDeletedNodes.filter(
      (node) => !action.nodes.some((updatedNode) => updatedNode.id === node.id)
    );
    actualDeletedNodes.push(...deletedNodes);

    const actualSuggestedTags = cloneDeep(state.suggestedTags);
    const updatedSuggestedTags = actualSuggestedTags?.filter(
      (tag) => !actualDeletedNodes.some((deletedNode) => deletedNode.treeId === tag.treeId && deletedNode.id === tag.id)
    );

    //replace the updated node that is a copy of a default node in state.defaultNodeCopies
    const oldDefaultNodeCopies = cloneDeep(state.defaultNodeCopies);
    const defaultNodeCopies = action.nodes.filter((node) => node.isDefaultNodeCopy === true);
    const actualDefaultNodeCopies = oldDefaultNodeCopies.filter(
      (node) => !action.nodes.some((updatedNode) => updatedNode.id === node.id)
    );
    actualDefaultNodeCopies.push(...defaultNodeCopies);

    return {
      ...state,
      activeNodes: actualActivatedNodes,
      deletedNodes: actualDeletedNodes,
      defaultNodeCopies: actualDefaultNodeCopies,
      isWbsUpdateInProgress: false,
      suggestedTags: updatedSuggestedTags,
    };
  }),
  on(WbsActions.categorySelected, (state, action) => {
    return {
      ...state,
      selectedCategory: action.category,
    };
  })
);

export function wbsReducer(state: WbsState | undefined, action: Action) {
  return reducer(state, action);
}
