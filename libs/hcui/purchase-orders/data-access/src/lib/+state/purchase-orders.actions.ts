import { createAction, props } from '@ngrx/store';
import { PurchaseOrder } from '@hcworkspace/data-models/contract-management-models';

export enum PurchaseOrdersActionTypes {
  DeletePurchaseOrder = '[PurchaseOrders] Delete PurchaseOrders',
  DeletePurchaseOrderSuccess = '[PurchaseOrders] Delete PurchaseOrders Success',
  DeletePurchaseOrderFailure = '[PurchaseOrders] Delete PurchaseOrders Failure',

  LoadPurchaseOrders = '[PurchaseOrders] Load PurchaseOrders',
  LoadPurchaseOrdersSuccess = '[PurchaseOrders] Load PurchaseOrders Success',
  LoadPurchaseOrdersFailure = '[PurchaseOrders] Load PurchaseOrders Failure',

  SavePurchaseOrder = '[PurchaseOrders] Save PurchaseOrder',
  SavePurchaseOrderSuccess = '[PurchaseOrders] Save PurchaseOrder Success',
  SavePurchaseOrderFailure = '[PurchaseOrders] Save PurchaseOrder Failure',

  OpenSliderPanel = '[PurchaseOrders] Open Slider Panel',
  CloseSliderPanel = '[PurchaseOrders] Close Slider Panel',
  
  LoadSites = '[PurchaseOrders] Load Sites',
  LoadContacts = '[PurchaseOrders] Load Contacts'
}

export const deletePurchaseOrder = createAction(
  PurchaseOrdersActionTypes.DeletePurchaseOrder,
  props<{ payload: string }>()
);

export const deletePurchaseOrderSuccess = createAction(
  PurchaseOrdersActionTypes.DeletePurchaseOrderSuccess,
  props<{ payload: string }>()
);

export const deletePurchaseOrderFailure = createAction(PurchaseOrdersActionTypes.DeletePurchaseOrderFailure);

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

export const openPanel = createAction(PurchaseOrdersActionTypes.OpenSliderPanel);

export const closePanel = createAction(PurchaseOrdersActionTypes.CloseSliderPanel);

export const loadSites = createAction(PurchaseOrdersActionTypes.LoadSites);

export const loadContacts = createAction(PurchaseOrdersActionTypes.LoadContacts);
