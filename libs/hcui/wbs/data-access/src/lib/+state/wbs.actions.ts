import { WbsTreeResponse } from './../models/wbsTreeResponse';
import { createAction, props, union } from '@ngrx/store';

export const triggerCreateCustomerForest = createAction('[Wbs] Trigger Create Customer Forest');

export const createCustomerForest = createAction('[Wbs] Create Customer Forest', (payload: string) => ({
  payload
}));

export const createCustomerForestSuccess = createAction(
  '[Wbs] Create Customer Forest Success',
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
  triggerCreateCustomerForest,
  createCustomerForest,
  createCustomerForestSuccess,
  wbsError
});

export type WbsActionsUnion = typeof wbsActions;
