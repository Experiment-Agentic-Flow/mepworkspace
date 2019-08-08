import { Action } from '@ngrx/store';
import { WbsItem } from './wbs-items.reducer';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';

export enum WbsItemsActionTypes {
  LoadWbsItems = '[WbsItems] Load WbsItems',
  WbsItemsLoaded = '[WbsItems] WbsItems Loaded',
  WbsItemsLoadError = '[WbsItems] WbsItems Load Error',

  CreateWbsItem = '[WbsItems] WbsItems Create',
  WbsItemCreated = '[WbsItems] WbsItems Created',

  WbsItemDelete = '[WbsItems] WbsItems Delete',
  WbsItemDeleted = '[WbsItems] WbsItems Deleted',
  WbsItemDeleteError = '[WbsItems] WbsItems Delete Error'
}

export class LoadWbsItems implements Action {
  readonly type = WbsItemsActionTypes.LoadWbsItems;
}

export class WbsItemsLoadError implements Action {
  readonly type = WbsItemsActionTypes.WbsItemsLoadError;
  constructor(public payload: any) {}
}

export class WbsItemsLoaded implements Action {
  readonly type = WbsItemsActionTypes.WbsItemsLoaded;
  constructor(public payload: WbsItem[]) {}
}

//Create WbsItem
export class CreateWbsItem implements Action {
  readonly type = WbsItemsActionTypes.CreateWbsItem;
  constructor(public payload: WbsDto) {}
}

export class WbsItemCreated implements Action {
  readonly type = WbsItemsActionTypes.WbsItemCreated;
  constructor(public payload: WbsDto) {}
}

//Delete wbs
export class WbsItemDelete implements Action {
  readonly type = WbsItemsActionTypes.WbsItemDelete;
  constructor(public id: string) {}
}

export class WbsItemDeleted implements Action {
  readonly type = WbsItemsActionTypes.WbsItemDeleted;
  constructor(public id: string) {}
}

export class WbsItemDeleteError implements Action {
  readonly type = WbsItemsActionTypes.WbsItemDeleteError;
  constructor(public payload: any) {}
}


export type WbsItemsAction = LoadWbsItems | WbsItemsLoaded | WbsItemsLoadError | CreateWbsItem | WbsItemCreated | WbsItemDelete | WbsItemDeleted | WbsItemDeleteError;

export const fromWbsItemsActions = {
  LoadWbsItems,
  WbsItemsLoaded,
  WbsItemsLoadError,
  CreateWbsItem,
  WbsItemCreated,
  WbsItemDelete,
  WbsItemDeleted,
  WbsItemDeleteError
};
