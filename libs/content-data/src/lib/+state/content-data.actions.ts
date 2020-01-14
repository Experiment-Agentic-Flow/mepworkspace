import { Action } from '@ngrx/store';
import { DataFilter } from '../models/data-filter.model';
import { SearchResultsViewModel } from '../models/search-view.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';
import { LuckinsItemPriceViewModel } from '../models/luckins-item-price-view.model';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';

export enum ContentDataActionTypes {
  LoadContentData = '[ContentData] Load ContentData',
  ContentDataLoaded = '[ContentData] ContentData Loaded',
  ContentDataLoadError = '[ContentData] ContentData Load Error',
  RowItemSelected = '[ContentData] Row Item Selected',
  RowItemSelectedError = '[ContentData] Row Item Selected Error',
  ClearContentData = '[ContentData] Clear Content Data',
  ClearSelectedId = '[ContentData] Clear Selected Id',
  LoadItemDetails = '[ContentData] Load Item Details',
  ItemDetailsLoaded = '[ContentData] Item Details Loaded',
  LoadDataSourceItems = '[ContentData] Load Data Source Items',
  DataSourceItemsLoaded = '[ContentData] Data Source Items Loaded',
  CancelLoadPaging = '[ContentData] Cancel Load Paging',
  CancelLoadItemDetails = '[ContentData] Cancel Load ItemDetails',
  FetchPriceForLuckinsItems = '[ContentData] FetchPriceForLuckinsItems',
  PriceForLuckinsItemsLoaded = '[ContentData] PriceForLuckinsItemsLoaded',
  UnloadPricing = '[ContentData] UnloadPricing',
  CheckForPriceUpdates = '[ContentData] CheckForPriceUpdates',
  PriceUpdatesLoaded = '[ContentData] PriceUpdatesLoaded',
  CancelCheckForPriceUpdates = '[ContentData] CancelCheckForPriceUpdates'
}

export class LoadContentData implements Action {
  readonly type = ContentDataActionTypes.LoadContentData;
  constructor(public payload: DataFilter) {}
}

export class ContentDataLoadError implements Action {
  readonly type = ContentDataActionTypes.ContentDataLoadError;
  constructor(public payload: any) {}
}

export class ContentDataLoaded implements Action {
  readonly type = ContentDataActionTypes.ContentDataLoaded;
  constructor(public payload: SearchResultsViewModel[] | LuckinsSearchResultsViewModel[]) {}
}

export class RowItemSelectedError implements Action {
  readonly type = ContentDataActionTypes.RowItemSelectedError;
  constructor(public payload: any) {}
}

export class RowItemSelected implements Action {
  readonly type = ContentDataActionTypes.RowItemSelected;
  constructor(public payload: string) {}
}

export class ClearContentData implements Action {
  readonly type = ContentDataActionTypes.ClearContentData;
  constructor() {}
}

export class ClearSelectedId implements Action {
  readonly type = ContentDataActionTypes.ClearSelectedId;
  constructor() {}
}

export class LoadItemDetails implements Action {
  readonly type = ContentDataActionTypes.LoadItemDetails;
  constructor(public payload: string) {}
}

export class ItemDetailsLoaded implements Action {
  readonly type = ContentDataActionTypes.ItemDetailsLoaded;
  constructor(public payload: LuckinsFittingViewModel) {}
}

export class LoadDataSourceItems implements Action {
  readonly type = ContentDataActionTypes.LoadDataSourceItems;
  constructor(public payload: LuckinsSearchResultsViewModel[]) {}
}

export class DataSourceItemsLoaded implements Action {
  readonly type = ContentDataActionTypes.DataSourceItemsLoaded;
  constructor(public payload: any) {}
}

export class CancelLoadPaging implements Action {
  readonly type = ContentDataActionTypes.CancelLoadPaging;
  constructor() {}
}

export class CancelLoadItemDetails implements Action {
  readonly type = ContentDataActionTypes.CancelLoadItemDetails;
  constructor() {}
}

export class FetchPriceForLuckinsItems implements Action {
  readonly type = ContentDataActionTypes.FetchPriceForLuckinsItems;
  constructor(public payload: string) {}
}

export class PriceForLuckinsItemsLoaded implements Action {
  readonly type = ContentDataActionTypes.PriceForLuckinsItemsLoaded;
  constructor(public payload: LuckinsItemPriceViewModel) {}
}

export class UnloadPricing implements Action {
  readonly type = ContentDataActionTypes.UnloadPricing;
  constructor() {}
}

export class CheckForPriceUpdates implements Action {
  readonly type = ContentDataActionTypes.CheckForPriceUpdates;
  constructor(public payload: LuckinsItemPriceUpdate[]) {}
}

export class PriceUpdatesLoaded implements Action {
  readonly type = ContentDataActionTypes.PriceUpdatesLoaded;
  constructor(public payload: LuckinsItemPriceUpdate[]) {}
}

export class CancelCheckForPriceUpdates implements Action {
  readonly type = ContentDataActionTypes.CancelCheckForPriceUpdates;
  constructor() {}
}

export type ContentDataAction =
  | LoadContentData
  | ContentDataLoadError
  | ContentDataLoaded
  | RowItemSelected
  | RowItemSelectedError
  | ClearContentData
  | ClearSelectedId
  | LoadItemDetails
  | ItemDetailsLoaded
  | LoadDataSourceItems
  | DataSourceItemsLoaded
  | CancelLoadPaging
  | CancelLoadItemDetails
  | FetchPriceForLuckinsItems
  | PriceForLuckinsItemsLoaded
  | UnloadPricing
  | CheckForPriceUpdates
  | PriceUpdatesLoaded
  | CancelCheckForPriceUpdates;

export const fromContentDataActions = {
  LoadContentData,
  ContentDataLoadError,
  ContentDataLoaded,
  RowItemSelected,
  RowItemSelectedError,
  ClearContentData,
  ClearSelectedId,
  LoadItemDetails,
  ItemDetailsLoaded,
  LoadDataSourceItems,
  DataSourceItemsLoaded,
  CancelLoadPaging,
  CancelLoadItemDetails,
  FetchPriceForLuckinsItems,
  PriceForLuckinsItemsLoaded,
  UnloadPricing,
  CheckForPriceUpdates,
  PriceUpdatesLoaded,
  CancelCheckForPriceUpdates
};
