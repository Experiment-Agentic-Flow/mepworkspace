import { Action } from '@ngrx/store';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
//TODO: Import should start with @hcworkspace/ecui/
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';

export enum EstimateItemsActionTypes {
  SelectEstimateItems = '[EstimateItems] Select Estimate Items',
  EstimateItemsSelected = '[EstimateItems] Estimate Items Selected',
  SelectEstimateItemsError = '[EstimateItems] Select Estimate Items Error',
  ClearEstimateItemsState = '[EstimateItems] Clear Estimate Items State',
  SelectEstimateItem = '[EstimateItems] Select Estimate Item',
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

export class SelectEstimateItem implements Action {
  readonly type = EstimateItemsActionTypes.SelectEstimateItem;
  constructor(public payload: EstimateItem) { }
}

export type EstimateItemsAction = 
SelectEstimateItems | 
EstimateItemsSelected | 
SelectEstimateItemsError |
ClearEstimateItemsState |
SelectEstimateItem;

export const fromEstimateItemsActions = {
  SelectEstimateItems,
  EstimateItemsSelected,
  SelectEstimateItemsError,
  ClearEstimateItemsState,
  SelectEstimateItem
};
