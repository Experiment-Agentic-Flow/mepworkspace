import { createReducer, on, Action } from '@ngrx/store';
import { loadPurchaseOrdersFailure, loadPurchaseOrdersSuccess } from './purchase-orders.actions';
import { PurchaseOrder } from '../models/purchase-order';

export const PURCHASE_ORDERS_FEATURE_KEY = 'purchaseOrders';

export interface PurchaseOrdersState {
  purchaseOrders: PurchaseOrder[];
  hasLoadedPurchaseOrders: boolean;
  isBusy: boolean; // used for the busy spinner
}

export const initialPurchaseOrdersState: PurchaseOrdersState = {
  purchaseOrders: [],
  hasLoadedPurchaseOrders: false,
  isBusy: false,
};

export const reducer = createReducer(
  initialPurchaseOrdersState,
  on(loadPurchaseOrdersSuccess, (state, action) => ({
    ...state,
    purchaseOrders: action.payload,
    hasLoadedPurchaseOrders: true,
  })),
  on(loadPurchaseOrdersFailure, (state, action) => ({
    ...state,
    hasLoadedPurchaseOrders: false,
  }))
);

export function purchaseOrdersReducer(state: PurchaseOrdersState | undefined, action: Action) {
  return reducer(state, action);
}
