import { Action } from '@ngrx/store';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { WbsItemDto } from '../models/dto/wbsitem';

export enum WbsItemsActionTypes {
  LoadWbsItems = '[WbsItems] Load WbsItems',
  WbsItemsLoaded = '[WbsItems] WbsItems Loaded',
  WbsItemsLoadError = '[WbsItems] WbsItems Load Error',
  CreateWbsItem = '[WbsItems] WbsItems Create',
  WbsItemCreated = '[WbsItems] WbsItems Created',
  WbsItemEdited = '[WbsItems] WbsItems Edited',
  WbsItemEdit = '[WbsItems] WbsItems Edit',
  WbsItemDelete = '[WbsItems] WbsItems Delete',
  WbsItemDeleted = '[WbsItems] WbsItems Deleted',
  WbsItemDeleteError = '[WbsItems] WbsItems Delete Error',
  ClearUpdatedWbsItem = '[WbsItems] Clear Updated WbsItems',
  ClearCreatedWbsItem = '[WBsItems] Clear Created WbsItems',
  ClearWbsItemsState = '[WbsItems] Clear WbsItems State',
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
  constructor(public payload: WbsItemDto[]) {}
}

//Create WbsItem
export class CreateWbsItem implements Action {
  readonly type = WbsItemsActionTypes.CreateWbsItem;
  constructor(public payload: WbsItemDto) {}
}

export class WbsItemCreated implements Action {
  readonly type = WbsItemsActionTypes.WbsItemCreated;
  constructor(public payload: WbsItemDto) {}
}

//Edit WbsItem
export class WbsItemEdit implements Action {
  readonly type = WbsItemsActionTypes.WbsItemEdit;
  constructor(
    public payload: WbsItemDto,
    public patch: JsonPatch
  ) {}
}

export class WbsItemEdited implements Action {
  readonly type = WbsItemsActionTypes.WbsItemEdited;
  constructor(public payload: WbsItemDto) {}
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

export class ClearUpdatedWbsItem implements Action {
  readonly type = WbsItemsActionTypes.ClearUpdatedWbsItem;
  constructor() {}
}

export class ClearCreatedWbsItem implements Action {
  readonly type = WbsItemsActionTypes.ClearCreatedWbsItem;
  constructor() {}
}

export class ClearWbsItemsState implements Action {
  readonly type = WbsItemsActionTypes.ClearWbsItemsState;
}

export type WbsItemsAction =
  | LoadWbsItems
  | WbsItemsLoaded
  | WbsItemsLoadError
  | CreateWbsItem
  | WbsItemCreated
  | WbsItemDelete
  | WbsItemDeleted
  | WbsItemDeleteError
  | WbsItemEdit
  | WbsItemEdited
  | ClearUpdatedWbsItem
  | ClearCreatedWbsItem
  | ClearWbsItemsState;

export const fromWbsItemsActions = {
  LoadWbsItems,
  WbsItemsLoaded,
  WbsItemsLoadError,
  CreateWbsItem,
  WbsItemCreated,
  WbsItemEdit,
  WbsItemEdited,
  WbsItemDelete,
  WbsItemDeleted,
  WbsItemDeleteError,
  ClearUpdatedWbsItem,
  ClearCreatedWbsItem,
  ClearWbsItemsState,
};
