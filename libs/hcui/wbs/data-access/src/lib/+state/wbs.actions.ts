import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { createAction, props, union } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from './../models/wbsTreeResponse';

export const bulkUpdateNodes = createAction(
  '[Wbs] Bulk Update Nodes',
  props<{ nodes: WbsNode[]; forestId: string; treeId: string; isReorder?: boolean }>()
);
export const bulkUpdateNodesSuccess = createAction(
  '[Wbs] Bulk Update Nodes Success',
  props<{
    nodes: WbsNode[];
    defaultDeletedNodes: WbsNode[];
    forestId: string;
    treeId: string;
    isReorder?: boolean;
  }>()
);
export const bulkUpdateNodesFailure = createAction(
  '[Wbs] Bulk Update Nodes Failure',
  props<{ nodes: WbsNode[]; isReorder?: boolean }>()
);

export const reorderTag = createAction(
  '[Wbs] Reorder Tag',
  props<{
    itemToMoveId: string;
    lowerBoundKey: string | null;
    upperBoundKey: string | null;
    forestId: string;
    treeId: string;
  }>()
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

export const loadNodesSuccess = createAction('[Wbs] Load Nodes Success', props<{ tags: WbsNode[] }>());
export const loadNodesError = createAction('[Wbs] Load Nodes Error');

export const createNode = createAction('[Wbs] Create Node', props<{ node: WbsNode }>());
export const createNodeSuccess = createAction('[Wbs] Create Node Success', props<{ node: WbsNode }>());

export const createAdditionalTreesForForest = createAction(
  '[Wbs] Create Additional Trees For Forest',
  props<{
    forestId: string;
    referenceTreeIdNameList: { treeId: string; treeName: string }[];
    customerId: string;
    existingTrees?: WbsTreeResponse[];
  }>()
);

export const createTree = createAction('[Wbs] Create Tree', props<{ forestId: string; treeId: string }>());

export const checkExistingCustomerTrees = createAction(
  '[Wbs] Check Existing Customer Trees',
  props<{ forestId: string; referenceTreeIdNameList: { treeId: string; treeName: string }[] }>()
);

export const checkAdditionalTreesForForest = createAction(
  '[Wbs] Check Additional Trees For Forest',
  props<{
    forestId: string;
    additionalTreeIdNameList: { treeId: string; treeName: string }[];
    existingTrees: WbsTreeResponse[];
  }>()
);

export const checkAndCreateCustomerWbsForest = createAction(
  '[Wbs] Check And Create Customer Wbs Forest',
  props<{ customerId: string; referenceTreeIdNameList: { treeId: string; treeName: string }[] }>()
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

export const setSuggestedTags = createAction(
  '[Wbs] Set Suggested Tags',
  props<{ wbsNodesExtended: WbsNodeExtended[] }>()
);

export const setSelectedTags = createAction(
  '[Wbs] Set Item Nodes Extended',
  props<{ wbsNodesExtended: WbsNodeExtended[] }>()
);

export const categorySelected = createAction(
  '[Wbs] Category Selected',
  props<{
    category: { id: string; name: string; treeName: string; forestId: string; industry: Industry };
  }>()
);

const wbsActions = union({
  bulkUpdateNodes,
  bulkUpdateNodesSuccess,
  bulkUpdateNodesFailure,
  checkForCustomerWbsForest,
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsSetupError,
  wbsError,
  loadWbsReferenceDataSuccess,
  setCustomerForest,
  loadNodes,
  loadNodesSuccess,
  createNode,
  createNodeSuccess,
  createAdditionalTreesForForest,
  createTree,
  checkExistingCustomerTrees,
  checkAdditionalTreesForForest,
  checkAndCreateCustomerWbsForest,
  bulkUpdateDefaultNodes,
  bulkUpdateDefaultNodesSuccess,
  noDefaultNodeToUpdate,
  setSuggestedTags,
  categorySelected,
  reorderTag,
});

export type WbsActionsUnion = typeof wbsActions;
