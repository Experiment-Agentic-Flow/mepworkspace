import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, props, union } from '@ngrx/store';

export const checkforCustomerWbsForest = createAction('[Wbs] Check for Customer Wbs Forest');

export const createCustomerWbsForest = createAction(
  '[Wbs] Create Customer Wbs Forest',
  props<{ customerId: string }>()
);

export const navigateToEstimates = createAction('[Wbs] Redirect to estimates');

export const createCustomerForestWbsSuccess = createAction(
  '[Wbs] Create Customer Wbs Forest Success',
  props<{ wbsTreeResponse: WbsTreeResponse }>()
);

export const wbsError = createAction('[Wbs] WorkBreakdownStructures Error', props<{ message: string; error: any }>());

const wbsActions = union({
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsError
});

export type WbsActionsUnion = typeof wbsActions;
