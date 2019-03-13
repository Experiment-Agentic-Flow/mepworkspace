import { Action } from '@ngrx/store';
import { PricedItem } from '../models/priced-item.model';

export enum SummaryActionTypes {
  LoadPricedItems = '[Summary] Load Priced Items',
  PricedItemsLoaded = '[Summary] Priced Items Loaded',
  PricedItemsLoadError = '[Summary] Priced Items Load Error',
  UpdatePricedItemDiscountMultiplier = '[Summary] Update Priced Item Discount Multiplier',
  UpdatePricedItemNetPrice = '[Summary] Update Priced Item Net Price',
  UpdatePricedItemLaborHours = '[Summary] Update Priced Item Labor Hours'
}

export class LoadPricedItems implements Action {
  readonly type = SummaryActionTypes.LoadPricedItems;
}

export class PricedItemsLoadError implements Action {
  readonly type = SummaryActionTypes.PricedItemsLoadError;
  constructor(public payload: any) {}
}

export class PricedItemsLoaded implements Action {
  readonly type = SummaryActionTypes.PricedItemsLoaded;
  constructor(public payload: PricedItem[]) {}
}

export class UpdatePricedItemDiscountMultiplier implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemDiscountMultiplier;
  constructor(public payload: { id: string, discountMultiplier: number }) { }
}

export class UpdatePricedItemNetPrice implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemNetPrice;
  constructor(public payload: { id: string, netPrice: number }) { }
}

export class UpdatePricedItemLaborHours implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemLaborHours;
  constructor(public payload: { id: string, laborHours: number }) { }
}

export type SummaryAction = LoadPricedItems | PricedItemsLoaded | PricedItemsLoadError | UpdatePricedItemDiscountMultiplier | UpdatePricedItemNetPrice | UpdatePricedItemLaborHours;

export const fromSummaryActions = {
  LoadPricedItems,
  PricedItemsLoaded,
  PricedItemsLoadError,
  UpdatePricedItemDiscountMultiplier,
  UpdatePricedItemNetPrice,
  UpdatePricedItemLaborHours
};
