import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  OrderSummaryResponse,
  ProcurementPage,
  ResolutionEnum,
  ProjectInfo,
  OrderResponse,
  OrderLineResponse,
} from '@hcworkspace/sxui/orders/model';
import { createAction, props } from '@ngrx/store';

export const createOrders = createAction(
  '[Orders] Create Orders',
  props<{ createOrdersRequest: CreateOrdersRequest }>()
);

export const createOrdersSuccess = createAction('[Orders] Create Orders Success', props<{ orderIds: string[] }>());

export const createOrdersFailure = createAction('[Orders] Create Orders Failure');

export const syncOrder = createAction(
  '[Orders] Sync Order',
  props<{ order: OrderResponse; orderLines: OrderLineResponse[] }>()
);

export const syncOrderSuccess = createAction('[Orders] Sync Order Success', props<{ order: OrderResponse }>());

export const syncOrderFailure = createAction('[Orders] Sync Order Failure', props<{ reason: string }>());

export const deleteOrder = createAction('[Orders] Delete Order', props<{ id: string }>());

export const deleteOrderSuccess = createAction('[Orders] Delete Order Success', props<{ id: string }>());

export const deleteOrderFailure = createAction('[Orders] Delete Order Failure');

export const deleteOrderLine = createAction('[Orders] Delete Order Line', props<{ orderLineId: string }>());

export const deleteOrderLineSuccess = createAction('[Orders] Delete Order Line Success', props<{ orderLineId: string }>());

export const deleteOrderLineFailure = createAction('[Orders] Delete Order Line Failure', props<{ errorMessage: any }>());

export const loadOrder = createAction('[Orders] Load Order', props<{ orderId: string, pageNumber?: number; pageSize?: number }>());

export const loadOrderSuccess = createAction(
  '[Orders] Load Order Success',
  props<{ orderResponse: OrderResponse, orderLineResponse: Paginated<OrderLineResponse> }>()
);

export const loadOrderFailure = createAction('[Orders] Load Order Failure');

export const refreshOrderSummaries = createAction('[Orders] Refresh Order Summaries');

export const loadOrderSummaries = createAction(
  '[Orders] Load Order Summaries',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadOrderSummariesSuccess = createAction(
  '[Orders] Load Order Summaries Success',
  props<{ orderSummaries: ProcurementPage<OrderSummaryResponse> }>()
);

export const loadOrderSummariesFailure = createAction('[Orders] Load Order Summaries Failure');

export const saveOrder = createAction('[Orders] Save Order');

export const saveOrderSuccess = createAction('[Orders] Save Order Success');

export const saveOrderFailure = createAction('[Orders] Save Order Failure');

export const saveOrderLines = createAction(
  '[Orders] Save Order Lines',
  props<{ orderLineIds: string[] }>()
);

export const saveOrderLinesSuccess = createAction('[Orders] Save Order Lines Success');

export const saveOrderLinesFailure = createAction('[Orders] Save Order Lines Failure');

export const sendOrder = createAction(
  '[Orders] Send Order',
  props<{ emailRequest: OrderEmailRequestModel }>()
);

export const refreshStatus = createAction('[Orders] Refresh Status');

export const loadOrdersByOrderIds = createAction('[Orders] Load Orders By Order Ids', props<{ orderIds: string[] }>());

export const loadOrderSummariesByProjectId = createAction(
  '[Orders] Load Order Summaries By ProjectId',
  props<{ projectId: string; pageNumber: number; pageSize: number }>()
);

export const loadOrderSummariesByProjectIdSuccess = createAction(
  '[Orders] Load Order Summaries By ProjectId Success',
  props<{ orderSummaries: ProcurementPage<OrderSummaryResponse> }>()
);

export const loadOrderSummariesByProjectIdFailure = createAction('[Orders] Load Order Summaries By ProjectId Failure');

export const loadProjectInfo = createAction('[Orders] Load Project Info', (projectInfo: ProjectInfo) => ({ projectInfo }));

export const sendOrderSuccess = createAction('[Orders] Send Order Success');

export const sendOrderFailure = createAction('[Orders] Send Order Failure');

export const orderSelected = createAction('[Orders] Order Selected', props<{ id: string }>());

export const orderLineQuantityUpdated = createAction(
  '[Orders] Order Line Qty Updated',
  props<{ lineId: string; newQuantity: number }>()
);

export const orderLineRecalculateSuccess = createAction(
  '[Orders] Order Line Recalculated',
  props<{ lineId: string; newQuantity: number; newTotalCost: number }>()
);

export const orderLineRecalculateFailure = createAction(
  '[Orders] Order Line Recalculation Failure',
  props<{ lineId: string; oldQuantity: number }>()
);

export const setOrderLinesResolution = createAction(
  '[Orders] Set Order Lines Resolution',
  props<{ linesIds: string[]; resolution: ResolutionEnum }>()
);

export const setOrderLineResolution = createAction(
  '[Orders] Set Order Line Resolution',
  props<{ lineId: string; resolution: ResolutionEnum }>()
)

export const setOrdersBreadcrumbs = createAction(
  '[Orders] Set Orders BreadCrumbs',
  props<{ ordersBreadcrumbs: Breadcrumb[] }>()
);

export const confirmOrderSuccess = createAction('[Orders] Confirm Order Success');

export const orderDetailsChanged = createAction('[Orders] Order Details Changed', props<{ order: OrderResponse }>());

export const orderLinesDetailsChanged = createAction('[Orders] Order Lines Details Changed',props<{ orderLines: OrderLineResponse[] }>());
