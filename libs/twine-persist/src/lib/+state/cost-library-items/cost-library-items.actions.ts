import { Action } from '@ngrx/store';
import { ItemEntity } from './cost-library-items.reducer';
import { ItemDto } from 'apps/twineui/src/app/dto/item';

export enum CostLibraryItemsActionTypes {
  LoadCostLibraryItems = '[CostLibraryItems] Load CostLibraryItems',
  CostLibraryItemsLoaded = '[CostLibraryItems] CostLibraryItems Loaded',
  CostLibraryItemsLoadError = '[CostLibraryItems] CostLibraryItems Load Error',

  CreateCostLibraryItem = '[CostLibraryItems] Create CostLibraryItem',
  CostLibraryItemCreated = '[CostLibraryItems] CostLibraryItem Created',
  CostLibraryItemCreateError = '[CostLibraryItems] CostLibraryItem Create Error',

  DeleteCostLibraryItem = '[CostLibraryItems] Delete CostLibraryItem',
  CostLibraryItemDeleted = '[CostLibraryItems] CostLibraryItem Deleted',
  CostLibraryItemDeleteError = '[CostLibraryItems] CostLibraryItem Delete Error',

  UpdateCostLibraryItem = '[CostLibraryItems] Update CostLibraryItem',
  CostLibraryItemUpdated = '[CostLibraryItems] CostLibraryItem Updated',
  CostLibraryItemUpdateError = '[CostLibraryItems] CostLibraryItem Update Error',
}

export class LoadCostLibraryItems implements Action {
  readonly type = CostLibraryItemsActionTypes.LoadCostLibraryItems;
}

export class CostLibraryItemsLoadError implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemsLoadError;
  constructor(public payload: any) {}
}

export class CostLibraryItemsLoaded implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemsLoaded;
  constructor(public payload: ItemEntity[]) {}
}

export class CreateCostLibraryItem implements Action {
  readonly type = CostLibraryItemsActionTypes.CreateCostLibraryItem;
  constructor(public payload: ItemDto) {}
}

export class CostLibraryItemCreateError implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemCreateError;
  constructor(public payload: any) {}
}

export class CostLibraryItemCreated implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemCreated;
  constructor(public payload: ItemDto) {}
}

export class DeleteCostLibraryItem implements Action {
  readonly type = CostLibraryItemsActionTypes.DeleteCostLibraryItem;
  constructor(public id: string) {}
}

export class CostLibraryItemDeleteError implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemDeleteError;
  constructor(public payload: any) {}
}

export class CostLibraryItemDeleted implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemDeleted;
  constructor(public payload: ItemDto) {}
}

export class UpdateCostLibraryItem implements Action {
  readonly type = CostLibraryItemsActionTypes.UpdateCostLibraryItem;
  constructor(public payload: {[key: string]: any}) {}
}

export class CostLibraryItemUpdateError implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemUpdateError;
  constructor(public payload: any) {}
}

export class CostLibraryItemUpdated implements Action {
  readonly type = CostLibraryItemsActionTypes.CostLibraryItemUpdated;
}

export type CostLibraryItemsAction = 
  LoadCostLibraryItems | 
  CostLibraryItemsLoaded | 
  CostLibraryItemsLoadError |
  CreateCostLibraryItem |
  CostLibraryItemCreated |
  CostLibraryItemCreateError |
  DeleteCostLibraryItem |
  CostLibraryItemDeleted |
  CostLibraryItemDeleteError |
  UpdateCostLibraryItem |
  CostLibraryItemUpdated |
  CostLibraryItemUpdateError
  ;

export const fromCostLibraryItemsActions = {
  LoadCostLibraryItems,
  CostLibraryItemsLoaded,
  CostLibraryItemsLoadError,
  CreateCostLibraryItem,
  CostLibraryItemCreated,
  CostLibraryItemCreateError,
  DeleteCostLibraryItem,
  CostLibraryItemDeleted,
  CostLibraryItemDeleteError,
  UpdateCostLibraryItem,
  CostLibraryItemUpdated,
  CostLibraryItemUpdateError,
};
