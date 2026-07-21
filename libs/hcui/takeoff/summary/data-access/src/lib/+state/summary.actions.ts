import { Action } from '@ngrx/store';
import { SummaryNotification } from '../models/summary-notification-model';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';

export enum SummaryActionTypes {
  LoadContacts = '[Summary] Load Contacts',
  LoadSummaryNotification = '[Summary] Load Summary Notifications(Missing Price Information)',
  SummaryNotificationLoaded = '[Summary] Load Summary Notifications(Missing Price Information) Loaded',
  SummaryNotificationError = '[Summary] Load Summary Notifications(Missing Price Information) Error',
  CheckingPriceUpdateForEstimateLineItems = '[Summary] Checking Price Update For Estimate Line Items',
  PriceUpdateEstimateLineItemsLoaded = '[Summary] Price Update Estimate Line Items Loaded',
  FilterSummaryPricingUpdateItems = '[Summary] Filter Pricing Update Items',
  FilterSummaryMissingPriceItems = '[Summary] Filter Missing Price Items',
  FilterSummaryMissingLaborItems = '[Summary] Filter Missing Labor Items',
  SummaryGridLoadSuccess = '[Summary] Summary Grid Load Success',
  ClearNotificationsFilter = '[Summary] Clear Notifications Filter',
  AlternateItemSelected = '[Summary] Alternate Item Selected',
  GetReplacedItemDetailSuccess = '[Summary] Get Replaced Item Detail Success',
  GetReplacedItemDetailError = '[Summary] Get Replaced Item Detail Error',
  CreateAndSendQuote = '[Summary] Create And Send Quote',
  CreateAndSendQuoteSuccess = '[Summary] Create And Send Quote Success',
  CreateAndSendQuoteError = '[Summary] Create And Send Quote Error',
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

export class SummaryGridLoadSuccess implements Action {
  readonly type = SummaryActionTypes.SummaryGridLoadSuccess;
  constructor() {}
}

export class ClearNotificationsFilter implements Action {
  readonly type = SummaryActionTypes.ClearNotificationsFilter;
  constructor() {}
}

export class AlternateItemSelected implements Action {
  readonly type = SummaryActionTypes.AlternateItemSelected;
  constructor(public replacedId: string) {}
}

export class GetReplacedItemDetailSuccess implements Action {
  readonly type = SummaryActionTypes.GetReplacedItemDetailSuccess;
  constructor(
    public replacedItemDetail: ReplacedItemDetail,
    public isNew = false
  ) {}
}

export class GetReplacedItemDetailError implements Action {
  readonly type = SummaryActionTypes.GetReplacedItemDetailError;
}

export class CreateAndSendQuote implements Action {
  readonly type = SummaryActionTypes.CreateAndSendQuote;
  constructor(public payload: { itemIds: string[]; sendQuoteModel: any }) {}
}

export class CreateAndSendQuoteSuccess implements Action {
  readonly type = SummaryActionTypes.CreateAndSendQuoteSuccess;
  constructor(public payload: string) {}
}

export class CreateAndSendQuoteError implements Action {
  readonly type = SummaryActionTypes.CreateAndSendQuoteError;
  constructor(public payload: any) {}
}

export type SummaryAction =
  | LoadContacts
  | LoadSummaryNotification
  | SummaryNotificationLoaded
  | SummaryNotificationError
  | CheckingPriceUpdateForEstimateLineItems
  | PriceUpdateEstimateLineItemsLoaded
  | FilterSummaryPricingUpdateItems
  | FilterSummaryMissingPriceItems
  | FilterSummaryMissingLaborItems
  | SummaryGridLoadSuccess
  | ClearNotificationsFilter
  | AlternateItemSelected
  | GetReplacedItemDetailSuccess
  | GetReplacedItemDetailError
  | CreateAndSendQuote
  | CreateAndSendQuoteSuccess
  | CreateAndSendQuoteError;

export const fromSummaryActions = {
  LoadContacts,
  LoadSummaryNotification,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  CheckingPriceUpdateForEstimateLineItems,
  PriceUpdateEstimateLineItemsLoaded,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  SummaryGridLoadSuccess,
  ClearNotificationsFilter,
  AlternateItemSelected,
  GetReplacedItemDetailSuccess,
  GetReplacedItemDetailError,
  CreateAndSendQuote,
  CreateAndSendQuoteSuccess,
  CreateAndSendQuoteError,
};
