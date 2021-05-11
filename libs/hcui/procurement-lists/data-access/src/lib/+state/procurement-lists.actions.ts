import { createAction } from '@ngrx/store';

export enum ProcurementListsActionTypes {
  OpenSliderPanel = '[ProcurementLists] Open Slider Panel',
  CloseSliderPanel = '[ProcurementLists] Close Slider Panel',
  LoadPurchaseOrders = '[ProcurementLists] Load PurchaseOrders',
}

export const openPanel = createAction(ProcurementListsActionTypes.OpenSliderPanel);

export const closePanel = createAction(ProcurementListsActionTypes.CloseSliderPanel);

export const loadPurchaseOrders = createAction(ProcurementListsActionTypes.LoadPurchaseOrders);
