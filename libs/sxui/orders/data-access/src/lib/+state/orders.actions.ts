import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import { createAction, props } from '@ngrx/store';

export const createOrders = createAction('[Orders] Create Orders', props<{ createOrdersRequest: CreateOrdersRequest }>());

export const createOrdersSuccess = createAction('[Orders] Create Orders Success', props<{ orderHeaderIds: string[] }>());

export const createOrdersFailure = createAction('[Orders] Create Orders Failure');
