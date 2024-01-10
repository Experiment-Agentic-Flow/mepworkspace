import { Action } from '@ngrx/store';
import { SummaryNotification } from '../models/summary-notification-model';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { ManufacturerUpdateModel } from '../models/manufacturer-update.model';

export enum SummaryActionTypes {
  StartUpdatePricing = '[Summary] Start Update Pricing',
  PricingUpdateConnected = '[Summary] Pricing Update Connected',
  PricingUpdateDisconnected = '[Summary] Pricing Update Disconnected',
  EstimateLineItemsRetrieved = '[Summary] Estimate Line Items Retrieved',
  NewPricesRetrieved = '[Summary] New Prices Retrieved',
  ComputedNewPricesForEstimateLineItems = '[Summary] Computed New Prices For Estimate Line Items',
  ComputedNewPricesAssemblyLineItems = '[Summary] Computed New Prices Assembly Line Items',
  PricingUpdateCompleted = '[Summary] Pricing Update Completed',
  PricingUpdateFailed = '[Summary] Pricing Update Failed',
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
  SummaryGridLoadSuccess = '[Summary] Summary Grid Load Success',
  ClearNotificationsFilter = '[Summary] Clear Notifications Filter',
  AlternateItemSelected = '[Summary] Alternate Item Selected',
  GetReplacedItemDetailSuccess = '[Summary] Get Replaced Item Detail Success',
  GetReplacedItemDetailError = '[Summary] Get Replaced Item Detail Error',
}

export class StartUpdatePricing implements Action {
  readonly type = SummaryActionTypes.StartUpdatePricing;
  constructor(public manufacturerUpdateModel: ManufacturerUpdateModel) {}
}

export class PricingUpdateConnected implements Action {
  readonly type = SummaryActionTypes.PricingUpdateConnected;
  constructor() {}
}

export class PricingUpdateDisconnected implements Action {
  readonly type = SummaryActionTypes.PricingUpdateDisconnected;
  constructor() {}
}

export class EstimateLineItemsRetrieved implements Action {
  readonly type = SummaryActionTypes.EstimateLineItemsRetrieved;
  constructor() {}
}

export class NewPricesRetrieved implements Action {
  readonly type = SummaryActionTypes.NewPricesRetrieved;
  constructor() {}
}

export class ComputedNewPricesForEstimateLineItems implements Action {
  readonly type = SummaryActionTypes.ComputedNewPricesForEstimateLineItems;
  constructor() {}
}

export class ComputedNewPricesAssemblyLineItems implements Action {
  readonly type = SummaryActionTypes.ComputedNewPricesAssemblyLineItems;
  constructor() {}
}

export class PricingUpdateCompleted implements Action {
  readonly type = SummaryActionTypes.PricingUpdateCompleted;
  constructor() {}
}

export class PricingUpdateFailed implements Action {
  readonly type = SummaryActionTypes.PricingUpdateFailed;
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
  constructor(public replacedItemDetail: ReplacedItemDetail, public isNew = false) {}
}

export class GetReplacedItemDetailError implements Action {
  readonly type = SummaryActionTypes.GetReplacedItemDetailError;
}

export type SummaryAction =
  | StartUpdatePricing
  | PricingUpdateConnected
  | PricingUpdateDisconnected
  | EstimateLineItemsRetrieved
  | NewPricesRetrieved
  | ComputedNewPricesForEstimateLineItems
  | ComputedNewPricesAssemblyLineItems
  | PricingUpdateCompleted
  | PricingUpdateFailed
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
  | SummaryGridLoadSuccess
  | ClearNotificationsFilter
  | AlternateItemSelected
  | GetReplacedItemDetailSuccess
  | GetReplacedItemDetailError;

export const fromSummaryActions = {
  StartUpdatePricing,
  PricingUpdateConnected,
  PricingUpdateDisconnected,
  EstimateLineItemsRetrieved,
  NewPricesRetrieved,
  ComputedNewPricesForEstimateLineItems,
  ComputedNewPricesAssemblyLineItems,
  PricingUpdateCompleted,
  PricingUpdateFailed,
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
  SummaryGridLoadSuccess,
  ClearNotificationsFilter,
  AlternateItemSelected,
  GetReplacedItemDetailSuccess,
  GetReplacedItemDetailError,
};
