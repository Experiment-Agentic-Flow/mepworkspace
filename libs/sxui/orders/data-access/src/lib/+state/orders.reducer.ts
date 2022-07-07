import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import { OrderLineViewModel, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { createReducer, on, Action } from '@ngrx/store';

import * as OrdersActions from './orders.actions';

export const ORDERS_FEATURE_KEY = 'orders';

export interface OrdersState {
  orderIds: string[];
  order: OrderViewModel;
  orderLines: OrderLineViewModel[];
  ordersBreadcrumbs: Breadcrumb[];
}

export interface OrdersPartialState {
  readonly [ORDERS_FEATURE_KEY]: OrdersState;
}

export const initialState: OrdersState = {
  orderIds: [],
  order: undefined,
  orderLines: [],
  ordersBreadcrumbs: [],
};

const ordersReducer = createReducer(
  initialState,
  on(OrdersActions.createOrders, (state) => ({ ...state, orderIds: [] })),
  on(OrdersActions.createOrdersSuccess, (state, { orderIds: orderIds }) => ({ ...state, orderIds: orderIds })),
  on(OrdersActions.deleteOrderLine, (state, { orderLineId }) => ({
    ...state,
    orderLines: [...state.orderLines.filter((orderLine) => orderLine.id !== orderLineId)],
  })),
  on(OrdersActions.loadOrder, (state) => ({ ...state, order: undefined, orderLines: [] })),
  on(OrdersActions.loadOrderSuccess, (state, { orderView, orderLineViews }) => ({
    ...state,
    order: orderView,
    orderLines: orderLineViews,
  })),
  on(OrdersActions.orderLineRecalculateSuccess, (state, { lineId, newQuantity, newTotalPrice }) => {
    const orderLine = { ...state.orderLines.find((orderLine) => orderLine.id === lineId) };
    orderLine.quantity = newQuantity;
    orderLine.totalPrice = newTotalPrice;
    return {
      ...state,
      orderLines: [...state.orderLines.filter((orderLine) => orderLine.id !== lineId), orderLine],
    };
  }),
  on(OrdersActions.orderLineRecalculateFailure, (state, { lineId, oldQuantity }) => {
    const orderLine = { ...state.orderLines.find((orderLine) => orderLine.id === lineId) };
    orderLine.quantity = oldQuantity;
    return {
      ...state,
      orderLines: [...state.orderLines.filter((orderLine) => orderLine.id !== lineId), orderLine],
    };
  }),
  on(OrdersActions.setOrdersBreadcrumbs, (state, { ordersBreadcrumbs }) => ({
    ...state,
    ordersBreadcrumbs,
  }))
);

export function reducer(state: OrdersState | undefined, action: Action) {
  return ordersReducer(state, action);
}
