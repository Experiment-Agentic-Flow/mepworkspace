import { Action } from '@ngrx/store';
import { EstimateItemDto } from 'apps/twineui/src/app/dto/estimate-item';

export enum EstimateItemsActionTypes {
  SelectEstimateItems = '[EstimateItems] Select Estimate Items',
  EstimateItemsSelected = '[EstimateItems] Estimate Items Selected',
  SelectEstimateItemsError = '[EstimateItems] Select Estimate Items Error',
  ClearEstimateItemsState = '[EstimateItems] Clear Estimate Items State',

  AddEstimateItem = '[EstimateItem] Add Estimate Item',
  EstimateItemAdded = '[EstimateItem] Estimate Item Added',
  AddEstimateItemError = '[EstimateItem] Add Estimate Item Error'
}

export class SelectEstimateItems implements Action {
  readonly type = EstimateItemsActionTypes.SelectEstimateItems;
  constructor(public payload: string) { }
}

export class EstimateItemsSelected implements Action {
  readonly type = EstimateItemsActionTypes.EstimateItemsSelected;
  constructor(public payload: any) { }
}

export class SelectEstimateItemsError implements Action {
  readonly type = EstimateItemsActionTypes.SelectEstimateItemsError;
  constructor(public payload: any) { }
}

export class AddEstimateItem implements Action {
  readonly type = EstimateItemsActionTypes.AddEstimateItem;
  constructor(public payload: EstimateItemDto) { }
}

export class EstimateItemAdded implements Action {
  readonly type = EstimateItemsActionTypes.EstimateItemAdded;
  constructor(public payload: any) { }
}

export class AddEstimateItemError implements Action {
  readonly type = EstimateItemsActionTypes.AddEstimateItemError;
  constructor(public payload: any) { }
}

export class ClearEstimateItemsState implements Action {
  readonly type = EstimateItemsActionTypes.ClearEstimateItemsState;
}

export type EstimateItemsAction = 
SelectEstimateItems | 
EstimateItemsSelected | 
SelectEstimateItemsError |
AddEstimateItem |
EstimateItemAdded |
AddEstimateItemError |
ClearEstimateItemsState;

export const fromEstimateItemsActions = {
  SelectEstimateItems,
  EstimateItemsSelected,
  SelectEstimateItemsError,
  AddEstimateItem,
  EstimateItemAdded,
  AddEstimateItemError,
  ClearEstimateItemsState
};
