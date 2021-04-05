import { createReducer, on, Action } from '@ngrx/store';
import * as PurchaseOrdersAction from './purchase-orders.actions';
import { PurchaseOrder } from '@hcworkspace/data-models/contract-management-models';

export const PURCHASE_ORDERS_FEATURE_KEY = 'purchaseOrders';

export interface PurchaseOrdersState {
  purchaseOrders: PurchaseOrder[];
  hasLoadedPurchaseOrders: boolean;
  isBusy: boolean; // used for the busy spinner
  isPanelOpen: boolean;
}

export const initialPurchaseOrdersState: PurchaseOrdersState = {
  purchaseOrders: [],
  hasLoadedPurchaseOrders: false,
  isBusy: false,
  isPanelOpen: false,
};

export const reducer = createReducer(
  initialPurchaseOrdersState,
  on(PurchaseOrdersAction.deletePurchaseOrder, (state) => ({
    ...state,
    isBusy: true,
    isPanelOpen: true,
  })),
  on(PurchaseOrdersAction.deletePurchaseOrderFailure, (state) => ({
    ...state,
    isBusy: false,
    isPanelOpen: true,
  })),
  on(PurchaseOrdersAction.deletePurchaseOrderSuccess, (state, action) => {
    let updatedPurchaseOrders: PurchaseOrder[];

    if (state.purchaseOrders.findIndex((item) => item.id === action.payload) > -1) {
      updatedPurchaseOrders = state.purchaseOrders.filter((f) => f.id !== action.payload);

      return {
        ...state,
        purchaseOrders: updatedPurchaseOrders,
        isBusy: false,
        isPanelOpen: false,
      };
    }
    return {
      ...state,
      isBusy: false,
      isPanelOpen: false,
    };
  }),
  on(PurchaseOrdersAction.loadPurchaseOrdersSuccess, (state, action) => ({
    ...state,
    purchaseOrders: action.payload,
    hasLoadedPurchaseOrders: true,
  })),
  on(PurchaseOrdersAction.loadPurchaseOrdersFailure, (state, action) => ({
    ...state,
    hasLoadedPurchaseOrders: false,
  })),

  on(PurchaseOrdersAction.savePurchaseOrder, (state) => ({
    ...state,
    isBusy: true,
    isPanelOpen: true,
  })),
  on(PurchaseOrdersAction.savePurchaseOrderSuccess, (state, action) => {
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
      isPanelOpen: false,
    };
  }),
  on(PurchaseOrdersAction.savePurchaseOrderFailure, (state) => ({
    ...state,
    isBusy: false,
    isPanelOpen: true,
  })),
  on(PurchaseOrdersAction.openPanel, (state) => ({
    ...state,
    isPanelOpen: true,
  })),
  on(PurchaseOrdersAction.closePanel, (state) => ({
    ...state,
    isPanelOpen: false,
  }))
);

export function purchaseOrdersReducer(state: PurchaseOrdersState | undefined, action: Action) {
  return reducer(state, action);
}
