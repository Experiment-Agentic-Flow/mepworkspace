import { Action } from '@ngrx/store';
import { PipingItem } from '../models/piping-item.model';

export enum SummaryActionTypes {
  LoadPipingItems = '[Summary] Load Piping Items',
  PipingItemsLoaded = '[Summary] Piping Items Loaded',
  PipingItemsLoadError = '[Summary] Piping Items Load Error'
}

export class LoadPipingItems implements Action {
  readonly type = SummaryActionTypes.LoadPipingItems;
}

export class PipingItemsLoadError implements Action {
  readonly type = SummaryActionTypes.PipingItemsLoadError;
  constructor(public payload: any) {}
}

export class PipingItemsLoaded implements Action {
  readonly type = SummaryActionTypes.PipingItemsLoaded;
  constructor(public payload: PipingItem[]) {}
}

export type SummaryAction = LoadPipingItems | PipingItemsLoaded | PipingItemsLoadError;

export const fromSummaryActions = {
  LoadPipingItems,
  PipingItemsLoaded,
  PipingItemsLoadError
};
