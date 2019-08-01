import { Action } from '@ngrx/store';
import { Entity } from './wbs-items.reducer';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';

export enum WbsItemsActionTypes {
  LoadWbsItems = '[WbsItems] Load WbsItems',
  WbsItemsLoaded = '[WbsItems] WbsItems Loaded',
  WbsItemsLoadError = '[WbsItems] WbsItems Load Error',

  CreateWbsItem = '[WbsItems] WbsItems Create',
  WbsItemCreated = '[WbsItems] WbsItems Created'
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
  constructor(public payload: Entity[]) {}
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

export type WbsItemsAction = LoadWbsItems | WbsItemsLoaded | WbsItemsLoadError | CreateWbsItem | WbsItemCreated;

export const fromWbsItemsActions = {
  LoadWbsItems,
  WbsItemsLoaded,
  WbsItemsLoadError,
  CreateWbsItem,
  WbsItemCreated
};
