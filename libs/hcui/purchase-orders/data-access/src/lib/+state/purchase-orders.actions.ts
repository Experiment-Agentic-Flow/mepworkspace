import { createAction, props } from '@ngrx/store';
import { PurchaseOrder } from '../models/purchase-order';

export enum PurchaseOrdersActionTypes {
  LoadPurchaseOrders = '[PurchaseOrders] Load PurchaseOrders',
  LoadPurchaseOrdersSuccess = '[PurchaseOrders] Load PurchaseOrders Success',
  LoadPurchaseOrdersFailure = '[PurchaseOrders] Load PurchaseOrders Failure',

  SavePurchaseOrder = '[PurchaseOrders] Save PurchaseOrder',
  SavePurchaseOrderSuccess = '[PurchaseOrders] Save PurchaseOrder Success',
  SavePurchaseOrderFailure = '[PurchaseOrders] Save PurchaseOrder Failure',

  LoadSites = '[PurchaseOrders] Load Sites'
}

export const loadPurchaseOrders = createAction(PurchaseOrdersActionTypes.LoadPurchaseOrders);

export const loadPurchaseOrdersSuccess = createAction(
  PurchaseOrdersActionTypes.LoadPurchaseOrdersSuccess,
  props<{ payload: PurchaseOrder[] }>()
);

export const loadPurchaseOrdersFailure = createAction(PurchaseOrdersActionTypes.LoadPurchaseOrdersFailure);

export const savePurchaseOrder = createAction(
  PurchaseOrdersActionTypes.SavePurchaseOrder,
  props<{ payload: PurchaseOrder }>()
);

export const savePurchaseOrderSuccess = createAction(
  PurchaseOrdersActionTypes.SavePurchaseOrderSuccess,
  props<{ payload: PurchaseOrder }>()
);

export const savePurchaseOrderFailure = createAction(PurchaseOrdersActionTypes.SavePurchaseOrderFailure);

export const loadSites = createAction(PurchaseOrdersActionTypes.LoadSites);
