import { createAction } from '@ngrx/store';

export enum ProcurementListsActionTypes {
  OpenSliderPanel = '[ProcurementLists] Open Slider Panel',
  CloseSliderPanel = '[ProcurementLists] Close Slider Panel',
}

export const openPanel = createAction(ProcurementListsActionTypes.OpenSliderPanel);

export const closePanel = createAction(ProcurementListsActionTypes.CloseSliderPanel);
