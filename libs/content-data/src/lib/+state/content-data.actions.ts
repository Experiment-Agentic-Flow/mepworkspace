import { Action } from '@ngrx/store';
import { DataFilter } from '../models/data-filter.model';
import { SearchResultsViewModel } from '../models/search-view.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';

export enum ContentDataActionTypes {
  LoadContentData = '[ContentData] Load ContentData',
  ContentDataLoaded = '[ContentData] ContentData Loaded',
  ContentDataLoadError = '[ContentData] ContentData Load Error',
  RowItemSelected = '[ContentData] Row Item Selected',
  RowItemSelectedError = '[ContentData] Row Item Selected Error',
  ClearContentData = '[ContentData] Clear Content Data',
  ClearSelectedId = '[ContentData] Clear Selected Id'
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

export type ContentDataAction =
  | LoadContentData
  | ContentDataLoadError
  | ContentDataLoaded
  | RowItemSelected
  | RowItemSelectedError
  | ClearContentData
  | ClearSelectedId;

export const fromContentDataActions = {
  LoadContentData,
  ContentDataLoadError,
  ContentDataLoaded,
  RowItemSelected,
  RowItemSelectedError,
  ClearContentData,
  ClearSelectedId
};
