import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ORDERS_FEATURE_KEY, OrdersState } from './orders.reducer';

export const getOrdersState = createFeatureSelector<OrdersState>(ORDERS_FEATURE_KEY);

export const getOrderIds = createSelector(getOrdersState, (state: OrdersState) => state.orderIds);

export const getOrder = createSelector(getOrdersState, (state: OrdersState) => state.order);

export const getOrderSummaries = createSelector(getOrdersState, (state: OrdersState) => state.orderSummaries);

export const getOrderLines = createSelector(getOrdersState, (state: OrdersState) => state.orderLines);

export const getActiveOrderLines = createSelector(getOrdersState, (state: OrdersState) =>
  state.orderLines?.items?.filter((orderLine) => !orderLine.isDeleted)
);

export const getOrdersBreadcrumbs = createSelector(getOrdersState, (state: OrdersState) => state.ordersBreadcrumbs);

export const getProjectInfo = createSelector(getOrdersState, (state: OrdersState) => state.projectInfo);
