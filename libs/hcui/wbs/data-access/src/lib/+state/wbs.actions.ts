import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, props, union } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsNode } from '../models/wbs-node.model';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';

export const checkforCustomerWbsForest = createAction(
  '[Wbs] Check for Customer Wbs Forest',
  props<{ referenceTreeId: string }>()
);

export const createCustomerWbsForest = createAction(
  '[Wbs] Create Customer Wbs Forest',
  props<{ customerId: string; referenceTreeId: string }>()
);

export const createCustomerForestWbsSuccess = createAction(
  '[Wbs] Create Customer Wbs Forest Success',
  props<{ wbsTreeResponse: WbsTreeResponse }>()
);

export const wbsError = createAction('[Wbs] WorkBreakdownStructures Error', props<{ message: string; error?: any }>());

export const loadWbsReferenceData = createAction('[Wbs] Load Reference Data');

export const loadWbsReferenceDataSuccess = createAction(
  '[Wbs] Load Reference Data Success',
  (payload: WbsReferenceData[]) => ({ payload })
);

export const setCustomerForest = createAction(
  '[Wbs] Set Customer Forest',
  props<{ forestId: string; referenceTreeId: string }>()
);

export const loadNodes = createAction('[Wbs] Load Nodes', props<{ forestId: string; treeId: string }>());

export const loadNodesSuccess = createAction('[Wbs] Load Nodes Success', props<{ payload: WbsNode[] }>());
export const prepareNodeForEstimateLineItem = createAction(
  '[Wbs] Prepare Node Creation for EstimateLineItem',
  props<{ nodeName: string; item: EstimateLineItem }>()
);
export const createNodeForEstimateLineItem = createAction(
  '[Wbs] Create Node for EstimateLineItem',
  props<{ node: WbsNode; item: EstimateLineItem }>()
);
export const createNodeForEstimateLineItemSuccess = createAction(
  '[Wbs] Create Node for EstimateLineItem Success',
  props<{ node: WbsNode; item: EstimateLineItem }>()
);

const wbsActions = union({
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsError,
  loadWbsReferenceData,
  loadWbsReferenceDataSuccess,
  setCustomerForest,
  loadNodes,
  loadNodesSuccess,
  prepareNodeForEstimateLineItem,
  createNodeForEstimateLineItem,
  createNodeForEstimateLineItemSuccess,
});

export type WbsActionsUnion = typeof wbsActions;
