import { Tier, WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { createAction, props, union } from '@ngrx/store';
import { TreeResponse } from 'trimble-connect-sdk/organizer';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';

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

export const setSelectedNodesExtended = createAction(
  '[Wbs] Set Selected Nodes Extended',
  props<{ wbsNodesExtended: WbsNodeExtended[] }>()
);

export const categorySelected = createAction(
  '[Wbs] Category Selected',
  props<{ category: { id: string; name: string; treeName: string; forestId: string } }>()
);

export const loadTagsForCategory = createAction(
  '[Wbs] Load Tags For Category',
  props<{ categoryInfo: { forestId: string; treeId: string; deletedTags: boolean } }>()
);

export const loadTagsForCategorySuccess = createAction(
  '[Wbs] Load Tags For Category Success',
  props<{ tags: WbsNode[] }>()
);

export const loadTagsForCategoryError = createAction('[Wbs] Load Tags For Category Error');

export const saveWbsForEstimate = createAction(
  '[Wbs] Create Wbs for Estimate',
  props<{ wbsEstimateFilter: { industry: DiscriminatorIndustry, tier: Tier, region: Region, customerForestId: string, estimateId: string }, estimate: any }>()
);

export const saveWbsForEstimateSuccess = createAction(
  '[Wbs] Create Wbs for Estimate Success',
  props<{ wbsEstimateTrees: WorkBreakdownTree[], estimate: HcuiEstimateViewModel }>()
);

export const saveWbsForEstimateError = createAction('[Wbs] Create Wbs for Estimate Error');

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
  createNode,
  createNodeSuccess,
  createAdditionalTreesForForest,
  createAdditionalTreesForForestSuccess,
  createTree,
  checkExistingCustomerTrees,
  setCustomerTrees,
  checkAdditionalTreesForForest,
  additionalTreesForForestChecked,
  checkAndCreateCustomerWbsForest,
  updateWbsForestAndTrees,
  bulkUpdateDefaultNodes,
  bulkUpdateDefaultNodesSuccess,
  noDefaultNodeToUpdate,
  setSelectedNodesExtended,
  categorySelected
});

export type WbsActionsUnion = typeof wbsActions;
