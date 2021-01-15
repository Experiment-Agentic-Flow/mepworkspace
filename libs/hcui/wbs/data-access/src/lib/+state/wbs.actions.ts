import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, props, union } from '@ngrx/store';
import { WbsReferenceData } from '../models/wbsReferenceData';
export const checkforCustomerWbsForest = createAction('[Wbs] Check for Customer Wbs Forest');

export const createCustomerWbsForest = createAction(
  '[Wbs] Create Customer Wbs Forest',
  props<{ customerId: string }>()
);

export const createCustomerForestWbsSuccess = createAction(
  '[Wbs] Create Customer Wbs Forest Success',
  props<{ wbsTreeResponse: WbsTreeResponse }>()
);

export const wbsError = createAction('[Wbs] WorkBreakdownStructures Error', props<{ message: string; error: any }>());

export const loadWbsReferenceData = createAction('[Wbs] Load Reference Data');

export const loadWbsReferenceDataSuccess = createAction('[Wbs] Load Reference Data Success', (payload: WbsReferenceData[]) => ({ payload }));

const wbsActions = union({
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsError,
  loadWbsReferenceData,
  loadWbsReferenceDataSuccess
});

export type WbsActionsUnion = typeof wbsActions;
