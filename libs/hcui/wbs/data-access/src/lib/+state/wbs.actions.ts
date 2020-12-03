import { TreeResponse } from 'trimble-connect-sdk';
import { createAction, props, union } from '@ngrx/store';

export const createCustomerForest = createAction('[Wbs] Create Customer Forest', (payload: string) => ({
  payload
}));

export const createCustomerForestSuccess = createAction('[Wbs] Create Customer Forest Success', (payload: TreeResponse) => ({
  payload
}));

const wbsActions = union({
  createCustomerForest,
  createCustomerForestSuccess
});

export type WbsActionsUnion = typeof wbsActions;
