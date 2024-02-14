import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  OrderStatusEnum,
  OrderSummaryResponse,
  ProcurementPage,
  ProjectInfo,
  OrderResponse,
  OrderLineResponse,
  ProgressStatusEnum,
  ErpSync,
  Paginated} from '@hcworkspace/sxui/orders/model';
import { createReducer, on, Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';

import * as OrdersActions from './orders.actions';

export const ORDERS_FEATURE_KEY = 'orders';

export interface OrdersState {
  orderIds: string[];
  order: OrderResponse;
  orderSummaries: ProcurementPage<OrderSummaryResponse>;
  orderLines: Paginated<OrderLineResponse>;
  ordersBreadcrumbs: Breadcrumb[];
  projectInfo: ProjectInfo;
}

export interface OrdersPartialState {
  readonly [ORDERS_FEATURE_KEY]: OrdersState;
}

export const initialState: OrdersState = {
  orderIds: [],
  order: undefined,
  orderSummaries: undefined,
  orderLines: undefined,
  ordersBreadcrumbs: [],
  projectInfo: undefined
};

const ordersReducer = createReducer(
  initialState,
  on(OrdersActions.createOrders, (state) => ({ ...state, orderIds: [] })),
  on(OrdersActions.loadOrdersByOrderIds, (state, { orderIds }) => ({ ...state, orderIds })),
  on(OrdersActions.syncOrder, (state) => ({ ...state })),
  on(OrdersActions.syncOrderSuccess, (state, { order }) => ({
    ...state,
    order: {
      ...order,
      erpSync: {
        ...order.erpSync,
        status: { value: ProgressStatusEnum.InProgress }, syncDateTime: new Date('0001-01-01')
      } as ErpSync },
  })),
  on(OrdersActions.deleteOrderSuccess, (state, { id }) => ({
    ...state,
    orderIds: [...state.orderIds.filter((orderId) => orderId !== id)],
    order: undefined,
    orderLines: undefined,
  })),
  on(OrdersActions.deleteOrderLine, (state, action) => ({
    ...state,
    orderLines: { items: state.orderLines.items.filter((orderLine) => orderLine.id !== action.orderLineId) } as Paginated<OrderLineResponse>
  })),
  on(OrdersActions.loadOrder, (state) => ({ ...state, order: undefined, orderLines: undefined })),
  on(OrdersActions.loadOrderSuccess, (state, { orderResponse, orderLineResponse }) => ({
    ...state,
    order: orderResponse,
    orderLines: orderLineResponse
  })),
  on(OrdersActions.refreshOrderSummaries, (state) => ({
    ...state,
    orderSummaries: undefined
  })),
  on(OrdersActions.loadOrderSummariesSuccess, (state, action) => ({
    ...state,
    orderSummaries: {
      ...action.orderSummaries,
      items: [
        ...(state.orderSummaries?.items || []),
        ...(action.orderSummaries?.items || [])
      ]
    }
  })),
  on(OrdersActions.orderLineRecalculateSuccess, (state, { lineId, newQuantity, newTotalCost }) => {
    const orderLines: Paginated<OrderLineResponse> = cloneDeep(state.orderLines);
    const orderLine = orderLines.items.find((orderLine) => orderLine.id === lineId);
    orderLine.requestPricing.quantity = newQuantity;
    orderLine.requestPricing.totalPrice = newTotalCost;

    return {
      ...state,
      orderLines,
    };
  }),
  on(OrdersActions.orderLineRecalculateFailure, (state, { lineId, oldQuantity }) => {
    const orderLines = cloneDeep(state.orderLines);
    const orderLine = orderLines.items.find((orderLine) => orderLine.id === lineId);
    orderLine.requestPricing.quantity = oldQuantity;
    return {
      ...state,
      orderLines,
    };
  }),
  on(OrdersActions.setOrderLinesResolution, (state, { linesIds, resolution }) => {
    const orderLines: Paginated<OrderLineResponse> = cloneDeep(state.orderLines);
    orderLines.items
      .filter((orderLine) => linesIds.includes(orderLine.id))
      .forEach((selectedOrderLine) => (selectedOrderLine.resolution = resolution));
    return {
      ...state,
      orderLines,
    };
  }),
  on(OrdersActions.setOrderLineResolution, (state, { lineId, resolution }) => {
    const orderLines: Paginated<OrderLineResponse> = cloneDeep(state.orderLines);
    const orderLine = orderLines.items.find((orderLine) => orderLine.id === lineId);
    orderLine.resolution = resolution;
    return {
      ...state,
      orderLines
    }
  }),
  on(OrdersActions.saveOrderSuccess, (state) => {
    const cloneOrderLines = cloneDeep(state.orderLines);
    const orderLines = cloneOrderLines.items.filter((orderLine) => !orderLine.isDeleted);
    return {
      ...state,
      orderLines: { items: orderLines } as Paginated<OrderLineResponse>
    };
  }),
  on(OrdersActions.sendOrderSuccess, (state) => {
    const status = state.order.status.value === OrderStatusEnum.Draft ? OrderStatusEnum.Submitted : state.order.status.value;
    const cloneOrderLines = cloneDeep(state.orderLines);
    const orderLines = cloneOrderLines.items.filter((orderLine) => !orderLine.isDeleted);
    return {
      ...state,
      order: {
        ...state.order,
        status: {value: status},
      },
      orderLines: { items: orderLines } as Paginated<OrderLineResponse>
    };
  }),
  on(OrdersActions.refreshStatus, (state) => {
    const orderLines = cloneDeep(state.orderLines);
    setupMockSupplierValues(orderLines.items);
    return {
      ...state,
      order: {
        ...state.order,
        status: { value: OrderStatusEnum.ChangesPending },
      },
      orderLines,
    };
  }),
  on(OrdersActions.setOrdersBreadcrumbs, (state, { ordersBreadcrumbs }) => ({
    ...state,
    ordersBreadcrumbs,
  })),
  on(OrdersActions.addNewBreadcrumb, (state, { orderBreadcrumb }) => {
    const isAlreadyLast = state.ordersBreadcrumbs[state.ordersBreadcrumbs.length - 1].id === orderBreadcrumb.id;
    return {
      ...state,
      ordersBreadcrumbs: isAlreadyLast ? state.ordersBreadcrumbs :
    [
      ...state.ordersBreadcrumbs,
      orderBreadcrumb
    ]}
  }),
  on(OrdersActions.ordersBreadcrumbsChanged, (state, { index }) => ({    
      ...state,
      ordersBreadcrumbs: state.ordersBreadcrumbs.slice(0, index + 1)
  })),
  on(OrdersActions.confirmOrderSuccess, (state) => {
    return {
      ...state,
      order: {
        ...state.order,
        status: { value: OrderStatusEnum.Resubmitted },
      },
    };
  }),
  on(OrdersActions.orderDetailsChanged, (state, { order }) => {
    return {
      ...state,
      order: {
        ...state.order,
        ...order,
      },
    };
  }),
  on(OrdersActions.orderLinesDetailsChanged, (state, { orderLines }) => {
    return {
      ...state,
      orderLines: {
        ...state.orderLines,
        items: orderLines
      } as Paginated<OrderLineResponse>
    }
  }),
  on(OrdersActions.loadProjectInfo, (state, action) => ({
    ...state,
    projectInfo: action.projectInfo,
  }))
);

export function reducer(state: OrdersState | undefined, action: Action) {
  return ordersReducer(state, action);
}

function setupMockSupplierValues(orderLines: OrderLineResponse[]) {
  const mockValue = 1;
  orderLines.forEach((order: OrderLineResponse, index) => {
    switch (index) {
      case 1:
        order.supplierPrice = order.requestPricing.totalPrice;
        order.supplierQuantity = 0;
        break;
      case 2:
        order.supplierPrice = order.requestPricing.totalPrice - mockValue;
        order.supplierQuantity = order.requestPricing.quantity;
        break;
      case 3:
        order.supplierPrice = order.requestPricing.totalPrice;
        order.supplierQuantity = order.requestPricing.quantity - mockValue;
        break;
      case 4:
        order.supplierPrice = order.requestPricing.totalPrice - mockValue;
        order.supplierQuantity = order.requestPricing.quantity - mockValue;
        break;
      default:
        order.supplierPrice = order.requestPricing.totalPrice;
        order.supplierQuantity = order.requestPricing.quantity;
        break;
    }
  });
}
