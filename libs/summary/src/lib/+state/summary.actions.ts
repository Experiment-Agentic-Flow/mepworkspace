import { Action } from '@ngrx/store';
import { PipingItem } from '../models/piping-item.model';
import { UpdatablePipingItemProperties } from './summary.reducer';

export enum SummaryActionTypes {
  LoadPipingItems = '[Summary] Load Piping Items',
  PipingItemsLoaded = '[Summary] Piping Items Loaded',
  PipingItemsLoadError = '[Summary] Piping Items Load Error',
  UpdatePipingItem = '[Summary] Update Piping Item'
}

export class LoadPipingItems implements Action {
  readonly type = SummaryActionTypes.LoadPipingItems;
}

export class PipingItemsLoadError implements Action {
  readonly type = SummaryActionTypes.PipingItemsLoadError;o
  constructor(public payload: any) {}
}

export class PipingItemsLoaded implements Action {
  readonly type = SummaryActionTypes.PipingItemsLoaded;
  constructor(public payload: PipingItem[]) {}
}

export class UpdatePipingItem implements Action {
  readonly type = SummaryActionTypes.UpdatePipingItem;
  constructor(public payload: { id: string, update: { property: UpdatablePipingItemProperties, value } }) { }
}

export type SummaryAction = LoadPipingItems | PipingItemsLoaded | PipingItemsLoadError | UpdatePipingItem;

export const fromSummaryActions = {
  LoadPipingItems,
  PipingItemsLoaded,
  PipingItemsLoadError,
  UpdatePipingItem
};
