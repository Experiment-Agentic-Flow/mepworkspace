import { Action } from '@ngrx/store';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
//TODO: Import should start with @hcworkspace/ecui/
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';

export enum EstimateItemsActionTypes {
  SelectEstimateItems = '[EstimateItems] Select Estimate Items',
  EstimateItemsSelected = '[EstimateItems] Estimate Items Selected',
  SelectEstimateItemsError = '[EstimateItems] Select Estimate Items Error',
  ClearEstimateItemsState = '[EstimateItems] Clear Estimate Items State',

  AddEstimateItem = '[EstimateItem] Add Estimate Item',
  EstimateItemAdded = '[EstimateItem] Estimate Item Added',
  AddEstimateItemError = '[EstimateItem] Add Estimate Item Error',
  DeleteEstimateItem = '[EstimateItem] Delete Estimate Item',
  EstimateItemDeleted = '[EstimateItem] Estimate Item Deleted',
  DeleteEstimateItemError = '[EstimateItem] Delete Estimate Item Error',
  UpdateEstimateItem = '[EstimateItem] Update Estimate Item',
  EstimateItemUpdated = '[EstimateItem] Estimate Item Updated',
  UpdateEstimateItemError = '[EstimateItem] Update Estimate Item Error',

  SelectEstimateItem = '[EstimateItems] Select Estimate Item',
  EmptyEstimateItemSelected = '[EstimateItems] Empty Estimate Item',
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
  constructor(public payload: MEPAuditViewEstimateItemDto) { }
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

export interface EstimateItemDeleteRequest {
  itemId: string;
  estimateId: any;
}

export interface EstimateItemBatchDeleteRequest {
  itemIds: string[];
  estimateId: any;
}

export class DeleteEstimateItem implements Action {
  readonly type = EstimateItemsActionTypes.DeleteEstimateItem;
  constructor(public payload: EstimateItemDeleteRequest) { }
}

export class EstimateItemDeleted implements Action {
  readonly type = EstimateItemsActionTypes.EstimateItemDeleted;
  constructor(public payload: EstimateItemDeleteRequest) { }
}

export class DeleteEstimateItemError implements Action {
  readonly type = EstimateItemsActionTypes.DeleteEstimateItemError;
  constructor(public payload: any) { }
}

export class UpdateEstimateItem implements Action {
  readonly type = EstimateItemsActionTypes.UpdateEstimateItem;
  constructor(public id: string, public patch: JsonPatch) {}
}

export class EstimateItemUpdateError implements Action {
  readonly type = EstimateItemsActionTypes.UpdateEstimateItemError;
  constructor(public payload: any) {}
}

export class EstimateItemUpdated implements Action {
  readonly type = EstimateItemsActionTypes.EstimateItemUpdated;
}

export class SelectEstimateItem implements Action {
  readonly type = EstimateItemsActionTypes.SelectEstimateItem;
  constructor(public payload: EstimateItem) { }
}

export class EmptyEstimateItemSelected implements Action {
  readonly type = EstimateItemsActionTypes.EmptyEstimateItemSelected;
  constructor(public payload: boolean) { }
}

export type EstimateItemsAction = 
SelectEstimateItems | 
EstimateItemsSelected | 
SelectEstimateItemsError |
AddEstimateItem |
EstimateItemAdded |
AddEstimateItemError |
ClearEstimateItemsState |
DeleteEstimateItem |
EstimateItemDeleted |
DeleteEstimateItemError |
UpdateEstimateItem |
EstimateItemUpdated |
EstimateItemUpdateError | 
SelectEstimateItem |
EmptyEstimateItemSelected;

export const fromEstimateItemsActions = {
  SelectEstimateItems,
  EstimateItemsSelected,
  SelectEstimateItemsError,
  AddEstimateItem,
  EstimateItemAdded,
  AddEstimateItemError,
  ClearEstimateItemsState,
  DeleteEstimateItem,
  EstimateItemDeleted,
  DeleteEstimateItemError,
  UpdateEstimateItem,
  EstimateItemUpdated,
  EstimateItemUpdateError,
  SelectEstimateItem,
  EmptyEstimateItemSelected
};
