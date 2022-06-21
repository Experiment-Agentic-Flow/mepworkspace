import { createReducer, on, Action } from '@ngrx/store';

import * as OrdersActions from './orders.actions';

export const ORDERS_FEATURE_KEY = 'orders';

export interface OrdersState {
  orderHeaderIds: string[];
}

export interface OrdersPartialState {
  readonly [ORDERS_FEATURE_KEY]: OrdersState;
}

export const initialState: OrdersState = {
  orderHeaderIds: [],
};

const ordersReducer = createReducer(
  initialState,
  on(OrdersActions.createOrders, (state) => ({ ...state, orderHeaderIds: [] })),
  on(OrdersActions.createOrdersSuccess, (state, { orderHeaderIds }) => ({ ...state, orderHeaderIds }))
);

export function reducer(state: OrdersState | undefined, action: Action) {
  return ordersReducer(state, action);
}
