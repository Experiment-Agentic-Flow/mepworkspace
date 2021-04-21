import { Action, createReducer, on } from '@ngrx/store';
import * as ProcurementListsAction from './procurement-lists.actions';
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';

export const PROCUREMENT_LISTS_FEATURE_KEY = 'procurementLists';

export interface ProcurementListsState {
  isPanelOpen: boolean;
  purchaseOrders: PurchaseOrder[];
  hasLoadedPurchaseOrders: boolean;
}

export const initialProcurementListsState: ProcurementListsState = {
  isPanelOpen: false,
  purchaseOrders: [],
  hasLoadedPurchaseOrders: false,
};

export const reducer = createReducer(
  initialProcurementListsState,
  on(ProcurementListsAction.openPanel, (state) => ({
    ...state,
    isPanelOpen: true,
  })),
  on(ProcurementListsAction.closePanel, (state) => ({
    ...state,
    isPanelOpen: false,
  })),
  on(ProcurementListsAction.loadPurchaseOrdersSuccess, (state, action) => ({
    ...state,
    purchaseOrders: action.payload,
    hasLoadedPurchaseOrders: true,
  })),
  on(ProcurementListsAction.loadPurchaseOrdersFailure, (state, action) => ({
    ...state,
    hasLoadedPurchaseOrders: false,
  }))
);

export function procurementListsReducer(state: ProcurementListsState | undefined, action: Action) {
  return reducer(state, action);
}
