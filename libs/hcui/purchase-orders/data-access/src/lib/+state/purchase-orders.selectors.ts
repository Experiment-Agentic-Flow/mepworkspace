import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PURCHASE_ORDERS_FEATURE_KEY, PurchaseOrdersState } from './purchase-orders.reducer';

const getPurchaseOrdersState = createFeatureSelector<PurchaseOrdersState>(PURCHASE_ORDERS_FEATURE_KEY);

const getPurchaseOrders = createSelector(getPurchaseOrdersState, (state) => state.purchaseOrders);

const getLoadedPurchaseOrdersStatus = createSelector(getPurchaseOrdersState, (state) => state.hasLoadedPurchaseOrders);

const getBusySpinnerStatus = createSelector(getPurchaseOrdersState, (state) => state.isBusy);

const getStatusPanel = createSelector(getPurchaseOrdersState, (state) => state.isPanelOpen);

export const purchaseOrdersQuery = {
  getPurchaseOrders,
  getLoadedPurchaseOrdersStatus,
  getBusySpinnerStatus,
  getStatusPanel,
};
