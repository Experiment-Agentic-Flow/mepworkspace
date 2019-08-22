import { Action } from '@ngrx/store';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { SearchResultsViewModel } from '../models/search-view.model';
import { GridColumn } from '../models/grid-column.model';

export enum ContentDataActionTypes {
  LoadContentData = '[ContentData] Load ContentData',
  ContentDataLoaded = '[ContentData] ContentData Loaded',
  ContentDataLoadError = '[ContentData] ContentData Load Error',
  RowItemSelected = '[ContentData] Row Item Selected',
  RowItemSelectedError = '[ContentData] Row Item Selected Error',
  OnAddNewBDItem = '[ContentData] On Add New BD Item',
  NewBDItemAdded = '[ContentData] New BD Item Added',
  OnAddNewBDItemError = '[ContentData] On Add New BD Item Error',
  LoadGridColumns = '[ContentData] Load Grid Columns',
  GridColumnsLoaded = '[ContentData] Grid Columns Loaded'
}

export class LoadContentData implements Action {
  readonly type = ContentDataActionTypes.LoadContentData;
  constructor(public payload: FittingDataFilter) {}
}

export class ContentDataLoadError implements Action {
  readonly type = ContentDataActionTypes.ContentDataLoadError;
  constructor(public payload: any) {}
}

export class ContentDataLoaded implements Action {
  readonly type = ContentDataActionTypes.ContentDataLoaded;
  constructor(public payload: SearchResultsViewModel[]) {}
}

export class RowItemSelectedError implements Action {
  readonly type = ContentDataActionTypes.RowItemSelectedError;
  constructor(public payload: any) {}
}

export class RowItemSelected implements Action {
  readonly type = ContentDataActionTypes.RowItemSelected;
  constructor(public payload: string) {}
}

export class OnAddNewBDItem implements Action {
  readonly type = ContentDataActionTypes.OnAddNewBDItem;
  constructor(public payload: string) {}
}

export class NewBDItemAdded implements Action {
  readonly type = ContentDataActionTypes.NewBDItemAdded;
}

export class OnAddNewBDItemError implements Action {
  readonly type = ContentDataActionTypes.OnAddNewBDItemError;
  constructor(public payload: any) {}
}

export class LoadGridColumns implements Action {
  readonly type = ContentDataActionTypes.LoadGridColumns;
  constructor() {}
}

export class GridColumnsLoaded implements Action {
  readonly type = ContentDataActionTypes.GridColumnsLoaded;
  constructor(public payload: GridColumn[]) {}
}

export type ContentDataAction =
  | LoadContentData
  | ContentDataLoadError
  | ContentDataLoaded
  | RowItemSelected
  | RowItemSelectedError
  | OnAddNewBDItem
  | NewBDItemAdded
  | OnAddNewBDItemError
  | LoadGridColumns
  | GridColumnsLoaded;

export const fromContentDataActions = {
  LoadContentData,
  ContentDataLoadError,
  ContentDataLoaded,
  RowItemSelected,
  RowItemSelectedError,
  OnAddNewBDItem,
  NewBDItemAdded,
  OnAddNewBDItemError,
  LoadGridColumns,
  GridColumnsLoaded
};
