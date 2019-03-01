import { Action } from '@ngrx/store';
import { PipingItem } from '../models/piping-item.model';

export enum SummaryActionTypes {
  LoadPipingItems = '[Summary] Load Piping Items',
  PipingItemsLoaded = '[Summary] Piping Items Loaded',
  PipingItemsLoadError = '[Summary] Piping Items Load Error',
  UpdatePipingItemDiscountMultiplier = '[Summary] Update Piping Item Discount Multiplier',
  UpdatePipingItemNetPrice = '[Summary] Update Piping Net Price',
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

export class UpdatePipingItemDiscountMultiplier implements Action {
  readonly type = SummaryActionTypes.UpdatePipingItemDiscountMultiplier;
  constructor(public payload: { id: string, discountMultiplier: number }) { }
}

export class UpdatePipingItemNetPrice implements Action {
  readonly type = SummaryActionTypes.UpdatePipingItemNetPrice;
  constructor(public payload: { id: string, netPrice: number }) { }
}

export type SummaryAction = LoadPipingItems | PipingItemsLoaded | PipingItemsLoadError | UpdatePipingItemDiscountMultiplier | UpdatePipingItemNetPrice;

export const fromSummaryActions = {
  LoadPipingItems,
  PipingItemsLoaded,
  PipingItemsLoadError,
  UpdatePipingItemDiscountMultiplier,
  UpdatePipingItemNetPrice
};
