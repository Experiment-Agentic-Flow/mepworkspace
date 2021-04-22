import { MantaEmailRequestModel } from '../models/send-quote.model';
import { Action } from '@ngrx/store';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { SummaryNotification } from '../models/summary-notification-model';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';

export enum SummaryActionTypes {
  LoadSummary = '[Summary] Load',
  SummaryLoaded = '[Summary] Loaded',
  SummaryLoadError = '[Summary] Error',
  UpdatePricedItemDiscountMultiplier = '[Summary] Update Priced Item Discount Multiplier',
  BulkUpdatePricedItemDiscountMultiplier = '[Summary] Bulk Update Priced Item Discount Multiplier',
  UpdatePricedItemNetPrice = '[Summary] Update Priced Item Net Price',
  UpdatePricedItemLaborHours = '[Summary] Update Priced Item Labor Hours',
  UpdateSelectedPricedItems = '[Summary] Update Selected Priced Items',
  UpdatePricedItemVendor = '[Summary] Update Priced Items Vendor',
  SaveSummary = '[Summary] Save',
  SummarySaved = '[Summary] Saved',
  SummarySaveError = '[Summary] Save Error',
  ApplyPricingUpdate = '[Summary] Apply Pricing Update',
  ApplyPricingUpdateSuccess = '[Summary] Apply Pricing Update Success',
  ApplyPricingUpdateError = '[Summary] Apply Pricing Update Error',
  RequestVendorQuote = '[Summary] Request Vendor Quote',
  RequestVendorQuoteSent = '[Summary] Request Vendor Quote Sent',
  RequestVendorQuoteError = '[Summary] Request Vendor Quote Error',
  SaveAndRefreshPage = '[Summary] Save And Refresh Page',
  LoadContacts = '[Summary] Load Contacts',
  LoadSummaryNotification = '[Summary] Load Summary Notifications(Missing Price Information)',
  SummaryNotificationLoaded = '[Summary] Load Summary Notifications(Missing Price Information) Loaded',
  SummaryNotificationError = '[Summary] Load Summary Notifications(Missing Price Information) Error',
  CheckingPriceUpdateForEstimateLineItems = '[Summary] Checking Price Update For Estimate Line Items',
  PriceUpdateEstimateLineItemsLoaded = '[Summary] Price Update Estimate Line Items Loaded',
  ApplyPricingUpdateforEstimateLineItems = '[Summary] Apply Pricing Update for Estimate Line Items',
  ApplyPricingUpdateforEstimateLineItemsSuccess = '[Summary] Apply Pricing Update for Estimate Line Items Success',
  ApplyPricingUpdateforEstimateLineItemsError = '[Summary] Apply Pricing Update for Estimate Line Items Error',
  FilterSummaryPricingUpdateItems = '[Summary] Filter Pricing Update Items',
  FilterSummaryMissingPriceItems = '[Summary] Filter Missing Price Items',
  FilterSummaryMissingLaborItems = '[Summary] Filter Missing Labor Items',
  SummaryFilterApplied = '[Summary] Filter Applied',
  SummaryGridLoadSuccess = '[Summary] Summary Grid Load Success',
  ClearNotificationsFilter = '[Summary] Clear Notifications Filter',
}

export class LoadSummary implements Action {
  readonly type = SummaryActionTypes.LoadSummary;
  constructor() {}
}

export class SummaryLoadError implements Action {
  readonly type = SummaryActionTypes.SummaryLoadError;
  constructor(public payload: any) {}
}

export class SummaryLoaded implements Action {
  readonly type = SummaryActionTypes.SummaryLoaded;
  constructor(public summary: TakeoffSummary) {}
}

export class SaveSummary implements Action {
  readonly type = SummaryActionTypes.SaveSummary;
}

export class SummarySaveError implements Action {
  readonly type = SummaryActionTypes.SummarySaveError;
  constructor(public payload: any) {}
}

export class SummarySaved implements Action {
  readonly type = SummaryActionTypes.SummarySaved;
  constructor(public payload: TakeoffSummary) {}
}

export class UpdatePricedItemDiscountMultiplier implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemDiscountMultiplier;
  constructor(public payload: { ids: string[]; discountMultiplier: number }) {}
}

export class BulkUpdatePricedItemDiscountMultiplier implements Action {
  readonly type = SummaryActionTypes.BulkUpdatePricedItemDiscountMultiplier;
  constructor(public payload: { discountMultiplier: number }) {}
}

export class UpdatePricedItemNetPrice implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemNetPrice;
  constructor(public payload: { ids: string[]; netPrice: number }) {}
}

export class UpdatePricedItemVendor implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemVendor;
  constructor(public payload: { ids: string[]; vendor: string }) {}
}

export class UpdatePricedItemLaborHours implements Action {
  readonly type = SummaryActionTypes.UpdatePricedItemLaborHours;
  constructor(public payload: { ids: string[]; laborHours: number }) {}
}

export class UpdateSelectedPricedItems implements Action {
  readonly type = SummaryActionTypes.UpdateSelectedPricedItems;
  constructor(public payload: { ids: string[] }) {}
}

export class ApplyPricingUpdate implements Action {
  readonly type = SummaryActionTypes.ApplyPricingUpdate;
  constructor() {}
}

export class ApplyPricingUpdateSuccess implements Action {
  readonly type = SummaryActionTypes.ApplyPricingUpdateSuccess;
  constructor(public payload: string) {}
}

export class ApplyPricingUpdateError implements Action {
  readonly type = SummaryActionTypes.ApplyPricingUpdateError;
  constructor(public payload: any) {}
}

export class RequestVendorQuote implements Action {
  readonly type = SummaryActionTypes.RequestVendorQuote;
  constructor(public payload: MantaEmailRequestModel) {}
}

export class RequestVendorQuoteError implements Action {
  readonly type = SummaryActionTypes.RequestVendorQuoteError;
  constructor(public payload: any) {}
}

export class RequestVendorQuoteSent implements Action {
  readonly type = SummaryActionTypes.RequestVendorQuoteSent;
  constructor(public payload: TakeoffSummary) {}
}

//use this action to set summaryLoaded on false which activates the spinner
//this action is used also for the save summary in case a UK price update is done
//this is mainly used after a price update is done for UK
export class SaveAndRefreshPage implements Action {
  readonly type = SummaryActionTypes.SaveAndRefreshPage;
  constructor() {}
}

export class LoadContacts implements Action {
  readonly type = SummaryActionTypes.LoadContacts;
  constructor() {}
}

export class LoadSummaryNotification implements Action {
  readonly type = SummaryActionTypes.LoadSummaryNotification;
  constructor() {}
}

export class SummaryNotificationError implements Action {
  readonly type = SummaryActionTypes.SummaryNotificationError;
  constructor(public payload: any) {}
}

export class SummaryNotificationLoaded implements Action {
  readonly type = SummaryActionTypes.SummaryNotificationLoaded;
  constructor(public payload: SummaryNotification) {}
}

export class CheckingPriceUpdateForEstimateLineItems implements Action {
  readonly type = SummaryActionTypes.CheckingPriceUpdateForEstimateLineItems;
}

export class PriceUpdateEstimateLineItemsLoaded implements Action {
  readonly type = SummaryActionTypes.PriceUpdateEstimateLineItemsLoaded;
  constructor(public payload: EstimateLineItemPriceUpdate[]) {}
}

export class ApplyPricingUpdateforEstimateLineItems implements Action {
  readonly type = SummaryActionTypes.ApplyPricingUpdateforEstimateLineItems;
}

export class ApplyPricingUpdateforEstimateLineItemsSuccess implements Action {
  readonly type = SummaryActionTypes.ApplyPricingUpdateforEstimateLineItemsSuccess;
  constructor(public payload: string) {}
}

export class ApplyPricingUpdateforEstimateLineItemsError implements Action {
  readonly type = SummaryActionTypes.ApplyPricingUpdateforEstimateLineItemsError;
  constructor(public payload: any) {}
}

export class FilterSummaryPricingUpdateItems implements Action {
  readonly type = SummaryActionTypes.FilterSummaryPricingUpdateItems;
  constructor(public payload: boolean) {}
}

export class FilterSummaryMissingPriceItems implements Action {
  readonly type = SummaryActionTypes.FilterSummaryMissingPriceItems;
  constructor(public payload: boolean) {}
}

export class FilterSummaryMissingLaborItems implements Action {
  readonly type = SummaryActionTypes.FilterSummaryMissingLaborItems;
  constructor(public payload: boolean) {}
}

export class SummaryFilterApplied implements Action {
  readonly type = SummaryActionTypes.SummaryFilterApplied;
  constructor() {}
}
export class SummaryGridLoadSuccess implements Action {
  readonly type = SummaryActionTypes.SummaryGridLoadSuccess;
  constructor() {}
}

export class ClearNotificationsFilter implements Action {
  readonly type = SummaryActionTypes.ClearNotificationsFilter;
  constructor() {}
}

export type SummaryAction =
  | LoadSummary
  | SummaryLoaded
  | SummaryLoadError
  | UpdatePricedItemDiscountMultiplier
  | BulkUpdatePricedItemDiscountMultiplier
  | UpdatePricedItemNetPrice
  | UpdatePricedItemLaborHours
  | UpdateSelectedPricedItems
  | SaveSummary
  | SummarySaved
  | SummarySaveError
  | ApplyPricingUpdate
  | ApplyPricingUpdateSuccess
  | ApplyPricingUpdateError
  | UpdatePricedItemVendor
  | RequestVendorQuote
  | RequestVendorQuoteSent
  | RequestVendorQuoteError
  | SaveAndRefreshPage
  | LoadContacts
  | LoadSummaryNotification
  | SummaryNotificationLoaded
  | SummaryNotificationError
  | CheckingPriceUpdateForEstimateLineItems
  | PriceUpdateEstimateLineItemsLoaded
  | ApplyPricingUpdateforEstimateLineItems
  | ApplyPricingUpdateforEstimateLineItemsSuccess
  | ApplyPricingUpdateforEstimateLineItemsError
  | FilterSummaryPricingUpdateItems
  | FilterSummaryMissingPriceItems
  | FilterSummaryMissingLaborItems
  | SummaryFilterApplied
  | SummaryGridLoadSuccess
  | ClearNotificationsFilter;

export const fromSummaryActions = {
  LoadSummary,
  SummaryLoaded,
  SummaryLoadError,
  UpdatePricedItemDiscountMultiplier,
  BulkUpdatePricedItemDiscountMultiplier,
  UpdatePricedItemNetPrice,
  UpdatePricedItemLaborHours,
  UpdateSelectedPricedItems,
  UpdatePricedItemVendor,
  SaveSummary,
  SummarySaved,
  SummarySaveError,
  RequestVendorQuote,
  RequestVendorQuoteSent,
  RequestVendorQuoteError,
  SaveAndRefreshPage,
  LoadContacts,
  LoadSummaryNotification,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  CheckingPriceUpdateForEstimateLineItems,
  PriceUpdateEstimateLineItemsLoaded,
  ApplyPricingUpdateforEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItemsSuccess,
  ApplyPricingUpdateforEstimateLineItemsError,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  SummaryFilterApplied,
  SummaryGridLoadSuccess,
  ClearNotificationsFilter,
};
