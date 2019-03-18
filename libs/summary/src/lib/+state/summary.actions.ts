import { Action } from '@ngrx/store';
import { TakeoffSummary } from '../models/takeoff-summary.model';

export enum SummaryActionTypes {
  LoadSummary = '[Summary] Load',
  SummaryLoaded = '[Summary] Loaded',
  SummaryLoadError = '[Summary] Error',
  UpdatePricedItemDiscountMultiplier = '[Summary] Update Priced Item Discount Multiplier',
  UpdatePricedItemNetPrice = '[Summary] Update Priced Item Net Price',
  UpdatePricedItemLaborHours = '[Summary] Update Priced Item Labor Hours'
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

export type SummaryAction = LoadSummary | SummaryLoaded | SummaryLoadError | UpdatePricedItemDiscountMultiplier | UpdatePricedItemNetPrice| UpdatePricedItemLaborHours;

export const fromSummaryActions = {
  LoadSummary,
  SummaryLoaded,
  SummaryLoadError,
  UpdatePricedItemDiscountMultiplier,
  UpdatePricedItemNetPrice,
  UpdatePricedItemLaborHours
};
