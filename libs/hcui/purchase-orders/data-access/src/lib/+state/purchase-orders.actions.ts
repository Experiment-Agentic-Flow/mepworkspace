import { createAction, props } from '@ngrx/store';
import { PurchaseOrder } from '../models/purchase-order';

export enum PurchaseOrdersActionTypes {
  LoadPurchaseOrders = '[PurchaseOrders] Load PurchaseOrders',
  LoadPurchaseOrdersSuccess = '[PurchaseOrders] Load PurchaseOrders Success',
  LoadPurchaseOrdersFailure = '[PurchaseOrders] Load PurchaseOrders Failure',
}

export const loadPurchaseOrders = createAction(PurchaseOrdersActionTypes.LoadPurchaseOrders);

export const loadPurchaseOrdersSuccess = createAction(
  PurchaseOrdersActionTypes.LoadPurchaseOrdersSuccess,
  props<{ payload: PurchaseOrder[] }>()
);

export const loadPurchaseOrdersFailure = createAction(PurchaseOrdersActionTypes.LoadPurchaseOrdersFailure);
