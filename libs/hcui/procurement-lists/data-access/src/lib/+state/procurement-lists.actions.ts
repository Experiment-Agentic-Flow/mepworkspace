import { createAction, props } from '@ngrx/store';
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';

export enum ProcurementListsActionTypes {
  OpenSliderPanel = '[ProcurementLists] Open Slider Panel',
  CloseSliderPanel = '[ProcurementLists] Close Slider Panel',
  LoadPurchaseOrders = '[ProcurementLists] Load PurchaseOrders',
  LoadPurchaseOrdersSuccess = '[ProcurementLists] Load PurchaseOrders Success',
  LoadPurchaseOrdersFailure = '[ProcurementLists] Load PurchaseOrders Failure',
}

export const openPanel = createAction(ProcurementListsActionTypes.OpenSliderPanel);

export const closePanel = createAction(ProcurementListsActionTypes.CloseSliderPanel);

export const loadPurchaseOrders = createAction(ProcurementListsActionTypes.LoadPurchaseOrders);

export const loadPurchaseOrdersSuccess = createAction(
  ProcurementListsActionTypes.LoadPurchaseOrdersSuccess,
  props<{ payload: PurchaseOrder[] }>()
);

export const loadPurchaseOrdersFailure = createAction(ProcurementListsActionTypes.LoadPurchaseOrdersFailure);
