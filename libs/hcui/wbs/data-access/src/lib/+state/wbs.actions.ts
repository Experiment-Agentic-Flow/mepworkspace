import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, props, union } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsNode } from '@hcworkspace/hcui/shared/ui';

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

export const customerHasWbsForest = createAction(
  '[Wbs] Customer Has Wbs Forest',
  props<{ forestId: string; referenceTreeId: string }>()
);

export const loadNodes = createAction('[Wbs] Load Nodes', props<{ forestId: string; treeId: string }>());

export const loadNodesSuccess = createAction('[Wbs] Load Nodes Success', props<{ payload: WbsNode[] }>());

const wbsActions = union({
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsError,
  loadWbsReferenceData,
  loadWbsReferenceDataSuccess,
  customerHasWbsForest,
  loadNodes,
  loadNodesSuccess
});

export type WbsActionsUnion = typeof wbsActions;
