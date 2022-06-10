import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ORDERS_FEATURE_KEY, OrdersState } from './orders.reducer';

export const getOrdersState = createFeatureSelector<OrdersState>(ORDERS_FEATURE_KEY);

export const getOrderHeaderIds = createSelector(getOrdersState, (state: OrdersState) => state.orderHeaderIds);
