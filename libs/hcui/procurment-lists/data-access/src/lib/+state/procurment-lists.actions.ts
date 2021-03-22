import { createAction } from '@ngrx/store';

export enum ProcurmentListsActionTypes {
  OpenSliderPanel = '[ProcurmentLists] Open Slider Panel',
  CloseSliderPanel = '[ProcurmentLists] Close Slider Panel',
}

export const openPanel = createAction(ProcurmentListsActionTypes.OpenSliderPanel);

export const closePanel = createAction(ProcurmentListsActionTypes.CloseSliderPanel);
