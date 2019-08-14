import { Action } from '@ngrx/store';
import { SearchResultsViewModel } from 'libs/persist/src/lib/ticksheet/models/searchView-model';
import { FittingDataFilter } from '@hcworkspace/persist';

export enum ContentDataActionTypes {
  LoadContentData = '[ContentData] Load ContentData',
  ContentDataLoaded = '[ContentData] ContentData Loaded',
  ContentDataLoadError = '[ContentData] ContentData Load Error',
}

export class LoadContentData implements Action {
  readonly type = ContentDataActionTypes.LoadContentData;
  constructor(public payload: FittingDataFilter) { }
}

export class ContentDataLoadError implements Action {
  readonly type = ContentDataActionTypes.ContentDataLoadError;
  constructor(public payload: any) {}
}

export class ContentDataLoaded implements Action {
  readonly type = ContentDataActionTypes.ContentDataLoaded;
  constructor(public payload: SearchResultsViewModel[]) {}
}

export type ContentDataAction = LoadContentData | ContentDataLoadError | ContentDataLoaded;

export const fromContentDataActions = {
  LoadContentData,
  ContentDataLoadError,
  ContentDataLoaded
};
