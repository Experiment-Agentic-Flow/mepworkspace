import { Action } from '@ngrx/store';
import { TakeoffSummary } from '../models/takeoff-summary.model';

export enum SummaryActionTypes {
  LoadSummary = '[Summary] Load',
  SummaryLoaded = '[Summary] Loaded',
  SummaryLoadError = '[Summary] Error',
  UpdatePricedItemDiscountMultiplier = '[Summary] Update Priced Item Discount Multiplier',
  BulkUpdatePricedItemDiscountMultiplier= '[Summary] Bulk Update Priced Item Discount Multiplier',
  UpdatePricedItemNetPrice = '[Summary] Update Priced Item Net Price',
  UpdatePricedItemLaborHours = '[Summary] Update Priced Item Labor Hours',
  UpdateSelectedPricedItems = '[Summary] Update Selected Priced Items'
}

export class LoadSummary implements Action {
  readonly type = SummaryActionTypes.LoadSummary;
}

export class SummaryLoadError implements Action {
  readonly type = SummaryActionTypes.SummaryLoadError;
  constructor(public payload: any) {}
}

export class SummaryLoaded implements Action {
  readonly type = SummaryActionTypes.SummaryLoaded;
  constructor(public summary: TakeoffSummary) {}
}

export class UpdatePricedItemDiscountMultiplier implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemDiscountMultiplier;
  constructor(public payload: { ids: string[], discountMultiplier: number }) { }
}

export class BulkUpdatePricedItemDiscountMultiplier implements Action {
  readonly type = SummaryActionTypes.BulkUpdatePricedItemDiscountMultiplier;
  constructor(public payload: { discountMultiplier: number }) { }
}

export class UpdatePricedItemNetPrice implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemNetPrice;
  constructor(public payload: { ids: string[], netPrice: number }) { }
}

export class UpdatePricedItemLaborHours implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemLaborHours;
  constructor(public payload: { ids: string[], laborHours: number }) { }
}

export class UpdateSelectedPricedItems implements Action {

  readonly type = SummaryActionTypes.UpdateSelectedPricedItems;
  constructor(public payload: { ids: string[] }) { }
}
export type SummaryAction = LoadSummary | SummaryLoaded | SummaryLoadError | UpdatePricedItemDiscountMultiplier | BulkUpdatePricedItemDiscountMultiplier | UpdatePricedItemNetPrice| UpdatePricedItemLaborHours | UpdateSelectedPricedItems;

export const fromSummaryActions = {
  LoadSummary,
  SummaryLoaded,
  SummaryLoadError,
  UpdatePricedItemDiscountMultiplier,
  BulkUpdatePricedItemDiscountMultiplier,
  UpdatePricedItemNetPrice,
  UpdatePricedItemLaborHours,
  UpdateSelectedPricedItems
};
