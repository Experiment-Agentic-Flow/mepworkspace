import { Action } from '@ngrx/store';
import { Entity } from './wbs-items.reducer';

export enum WbsItemsActionTypes {
  LoadWbsItems = '[WbsItems] Load WbsItems',
  WbsItemsLoaded = '[WbsItems] WbsItems Loaded',
  WbsItemsLoadError = '[WbsItems] WbsItems Load Error'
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

export type WbsItemsAction = LoadWbsItems | WbsItemsLoaded | WbsItemsLoadError;

export const fromWbsItemsActions = {
  LoadWbsItems,
  WbsItemsLoaded,
  WbsItemsLoadError
};
