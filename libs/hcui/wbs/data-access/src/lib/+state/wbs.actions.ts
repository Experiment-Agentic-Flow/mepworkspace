import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, props, union } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsNode } from '../models/wbs-node.model';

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
export const createNode = createAction('[Wbs] Create Node', props<{ newNode: WbsNode }>());
export const createNodeSuccess = createAction('[Wbs] Create Node Success', props<{ payload: WbsNode }>());

const wbsActions = union({
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsError,
  loadWbsReferenceData,
  loadWbsReferenceDataSuccess,
  setCustomerForest,
  loadNodes,
  loadNodesSuccess,
});

export type WbsActionsUnion = typeof wbsActions;
