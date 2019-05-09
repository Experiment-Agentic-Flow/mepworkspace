import { Action } from '@ngrx/store';
import { Entity } from './cost-library-items.reducer';

export enum CostLibraryItemsActionTypes {
  LoadCostLibraryItems = '[CostLibraryItems] Load CostLibraryItems',
  CostLibraryItemsLoaded = '[CostLibraryItems] CostLibraryItems Loaded',
  CostLibraryItemsLoadError = '[CostLibraryItems] CostLibraryItems Load Error'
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
  constructor(public payload: Entity[]) {}
}

export type CostLibraryItemsAction = LoadCostLibraryItems | CostLibraryItemsLoaded | CostLibraryItemsLoadError;

export const fromCostLibraryItemsActions = {
  LoadCostLibraryItems,
  CostLibraryItemsLoaded,
  CostLibraryItemsLoadError
};
