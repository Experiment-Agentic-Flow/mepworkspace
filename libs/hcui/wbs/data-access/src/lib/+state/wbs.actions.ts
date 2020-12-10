import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, union } from '@ngrx/store';

export const checkforCustomerWbsForest = createAction('[Wbs] Check for Customer Wbs Forest');

export const createCustomerWbsForest = createAction('[Wbs] Create Customer Wbs Forest', (payload: string) => ({
  payload
}));

export const navigateToEstimates = createAction('[Wbs] Redirect to estimates');

export const createCustomerForestWbsSuccess = createAction(
  '[Wbs] Create Customer Wbs Forest Success',
  (payload: WbsTreeResponse) => ({
    payload
  })
);

export const wbsError = createAction(
  '[Wbs] WorkBreakdownStructures Error',
  (payload: { message: string; error: any }) => ({
    payload
  })
);

const wbsActions = union({
  createCustomerWbsForest,
  createCustomerForestWbsSuccess,
  wbsError
});

export type WbsActionsUnion = typeof wbsActions;
