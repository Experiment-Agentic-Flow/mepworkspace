import { createReducer, on, Action } from '@ngrx/store';
import {
  loadPurchaseOrdersFailure,
  loadPurchaseOrdersSuccess,
  savePurchaseOrder,
  savePurchaseOrderFailure,
  savePurchaseOrderSuccess,
  deletePurchaseOrder,
  deletePurchaseOrderFailure,
  deletePurchaseOrderSuccess,
} from './purchase-orders.actions';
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
  })),
  on(deletePurchaseOrder, (state) => ({
    ...state,
    isBusy: true,
  })),
  on(deletePurchaseOrderFailure, (state) => ({
    ...state,
    isBusy: false,
  })),
  on(deletePurchaseOrderSuccess, (state, action) => {
    let updatedPurchaseOrders: PurchaseOrder[];

    if (state.purchaseOrders.findIndex((item) => item.id === action.payload) > -1) {
      updatedPurchaseOrders = state.purchaseOrders.filter((f) => f.id !== action.payload);

      return {
        ...state,
        purchaseOrders: updatedPurchaseOrders,
        isBusy: false,
      };
    }
  }),
  on(savePurchaseOrder, (state) => ({
    ...state,
    isBusy: true,
  })),
  on(savePurchaseOrderSuccess, (state, action) => {
    let updatedPurchaseOrders: PurchaseOrder[];
    if (state.purchaseOrders.findIndex((item) => item.id === action.payload.id) > -1) {
      updatedPurchaseOrders = state.purchaseOrders.map((item) =>
        item.id === action.payload.id ? action.payload : item
      );
    } else {
      updatedPurchaseOrders = [...state.purchaseOrders, action.payload];
    }
    return {
      ...state,
      purchaseOrders: updatedPurchaseOrders,
      isBusy: false,
    };
  }),
  on(savePurchaseOrderFailure, (state) => ({
    ...state,
    isBusy: false,
  }))
);

export function purchaseOrdersReducer(state: PurchaseOrdersState | undefined, action: Action) {
  return reducer(state, action);
}
