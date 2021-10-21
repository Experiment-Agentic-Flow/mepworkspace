import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, props, union } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { TreeResponse } from 'trimble-connect-sdk/organizer';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';

export const bulkUpdateNodes = createAction(
  '[Wbs] Bulk Update Nodes',
  props<{ nodes: WbsNode[]; forestId: string; treeId: string }>()
);

export const bulkUpdateNodesSuccess = createAction(
  '[Wbs] Bulk Update Nodes Success',
  props<{ nodes: WbsNode[]; defaultDeletedNodes: WbsNode[]; forestId: string; treeId: string }>()
);

export const checkForCustomerWbsForest = createAction(
  '[Wbs] Check For Customer Wbs Forest',
  props<{ referenceTreeIdNameList: { treeId: string; treeName: string }[] }>()
);

export const createCustomerWbsForest = createAction(
  '[Wbs] Create Customer Wbs Forest',
  props<{ customerId: string; referenceTreeIdNameList: { treeId: string; treeName: string }[] }>()
);

export const createCustomerForestWbsSuccess = createAction(
  '[Wbs] Create Customer Wbs Forest Success',
  props<{ wbsTreeResponse: WbsTreeResponse; additionalTreesToCreate: { treeId: string; treeName: string }[] }>()
);

export const wbsSetupError = createAction(
  '[Wbs] WorkBreakdownStructures Setup Error',
  props<{ message: string; error?: any }>()
);

export const wbsError = createAction('[Wbs] WorkBreakdownStructures Error');

export const loadWbsReferenceData = createAction('[Wbs] Load Reference Data');

export const loadWbsReferenceDataSuccess = createAction(
  '[Wbs] Load Reference Data Success',
  (payload: WbsReferenceData[]) => ({ payload })
);

export const setCustomerForest = createAction(
  '[Wbs] Set Customer Forest',
  props<{ forestId: string; referenceTreeIdNameList: { treeId: string; treeName: string }[] }>()
);

export const loadNodes = createAction(
  '[Wbs] Load Nodes',
  props<{ treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[] }>()
);

export const loadNodesSuccess = createAction('[Wbs] Load Nodes Success', props<{ payload: WbsNode[] }>());
export const loadNodesError = createAction('[Wbs] Load Nodes Error');

export const prepareNodeCreation = createAction('[Wbs] Prepare Node Creation', props<{ nodeName: string }>());
export const createNode = createAction('[Wbs] Create Node', props<{ node: WbsNode }>());
export const createNodeSuccess = createAction('[Wbs] Create Node Success', props<{ node: WbsNode }>());

export const createAdditionalTreesForForest = createAction(
  '[Wbs] Create Additional Trees For Forest',
  props<{ forestId: string; referenceTreeIdNameList: { treeId: string; treeName: string }[]; customerId: string }>()
);

export const createAdditionalTreesForForestSuccess = createAction(
  '[Wbs] Create Additional Trees For Forest Success',
  props<{ customerTrees: WbsTreeResponse[] }>()
);

export const createTree = createAction('[Wbs] Create Tree', props<{ forestId: string; treeId: string }>());

export const checkExistingCustomerTrees = createAction(
  '[Wbs] Check Existing Customer Trees',
  props<{ forestId: string; referenceTreeIdNameList: { treeId: string; treeName: string }[] }>()
);

export const setCustomerTrees = createAction('[Wbs] Set Customer Trees', props<{ customerTrees: TreeResponse[] }>());

export const checkAdditionalTreesForForest = createAction('[Wbs] Check Additional Trees For Forest');

export const additionalTreesForForestChecked = createAction('[Wbs] Additional Trees For Forest Checked');

export const setLastUserWbsNode = createAction('[Wbs] Set Last User Wbs Node', props<{ node: WbsNode }>());

export const resetLastUserWbsNode = createAction('[Wbs] Reset Last User Wbs Node');

export const toggleManageWbsSlider = createAction('[Wbs] Toggle Manage WBS Slider', props<{ isOpened: boolean }>());

export const checkAndCreateCustomerWbsForest = createAction(
  '[Wbs] Check And Create Customer Wbs Forest',
  props<{ customerId: string; referenceTreeIdNameList: { treeId: string; treeName: string }[] }>()
);

export const updateWbsForestAndTrees = createAction(
  '[Wbs] Update Wbs Forest And Trees',
  props<{
    forestId: string;
    additionalTreeIdNameList: { treeId: string; treeName: string }[];
    existingTrees: WbsTreeResponse[];
  }>()
);

export const bulkUpdateDefaultNodes = createAction(
  '[Wbs] Bulk Update Default Nodes',
  props<{ defaultDeletedNodes: WbsNode[]; forestId: string; treeId: string }>()
);

export const bulkUpdateDefaultNodesSuccess = createAction(
  '[Wbs] Bulk Update Default Nodes Success',
  props<{ nodes: WbsNode[] }>()
);

export const noDefaultNodeToUpdate = createAction('[Wbs] No Default Node To Update');

export const setOrCreateWorkBreakdown = createAction(
  '[Wbs] Set Or Create WorkBreakdown',
  props<{ node: WbsNode }>()
);

export const setLastUsedWorkBreakdowns = createAction('[Wbs] Set Last Used WorkBreakdowns', props<{ estimateLineItem: EstimateLineItem }>());
export const setLastUsedWorkBreakdownsSuccess = createAction('[Wbs] Set Last Used WorkBreakdowns Success', props<{ wbsNodes: WbsNode[] }>());
export const resetUsedWorkBreakdowns = createAction('[Wbs] Reset Last Used WorkBreakdowns');

const wbsActions = union({
  bulkUpdateNodes,
  bulkUpdateNodesSuccess,
  checkForCustomerWbsForest,
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsSetupError,
  wbsError,
  loadWbsReferenceData,
  loadWbsReferenceDataSuccess,
  setCustomerForest,
  loadNodes,
  loadNodesSuccess,
  prepareNodeCreation,
  createNode,
  createNodeSuccess,
  createAdditionalTreesForForest,
  createAdditionalTreesForForestSuccess,
  createTree,
  checkExistingCustomerTrees,
  setCustomerTrees,
  checkAdditionalTreesForForest,
  additionalTreesForForestChecked,
  setLastUserWbsNode,
  resetLastUserWbsNode,
  toggleManageWbsSlider,
  checkAndCreateCustomerWbsForest,
  updateWbsForestAndTrees,
  bulkUpdateDefaultNodes,
  bulkUpdateDefaultNodesSuccess,
  noDefaultNodeToUpdate,
  setOrCreateWorkBreakdown,
  setLastUsedWorkBreakdowns,
  setLastUsedWorkBreakdownsSuccess,
  resetUsedWorkBreakdowns
});

export type WbsActionsUnion = typeof wbsActions;
