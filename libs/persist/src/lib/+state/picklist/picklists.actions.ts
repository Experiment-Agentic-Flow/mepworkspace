import { Action } from '@ngrx/store';
import { Entity } from './picklists.reducer';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';
import { CreateCustomItemModel } from '@hcworkspace/persist';
import { PricingViewModel } from '../../item/models/pricingview-model';

export enum PicklistsActionTypes {
  LoadPicklists = '[Picklists] Load Picklists',
  PicklistsLoaded = '[Picklists] Picklists Loaded',
  PicklistsLoadError = '[Picklists] Picklists Load Error',
  LoadFlatSystems = "[Picklists] LoadFloatSystems",
  FlatSystemsLoaded = "[Picklists] FlatSystemsLoaded",
  FlatSystemsLoadError = "[Picklists] FlatSystemsLoadError",
  TakeoffPicklistSelected = "[Picklists] TakeoffPicklistSelected",
  PartsLoaded = "[Picklists] PartsLoaded",
  PartsLoadedError = "[Picklists] PartsLoadedError",
  LoadPickListParts = "[Picklists] LoadPickListParts",
  TakeoffItemSelected = "[Picklists] TakeoffItemSelected",
  CreateNewItem = "[Picklists] CreateNewItem",
  CustomItemAdded = "[Picklists] CustomItemAdded",
  CreateNewItemError = "[Picklists] CreateNewItemError",
  CreateNewBDItem = "[Picklists]  CreateNewBDItem",
  ItemSizeSelected = '[Picklists]  ItemSizeSelected',
  SelectedItemPriceLoaded = '[Picklists]  SelectedItemPriceLoaded',
  SelectedItemPriceLoadedError = '[Picklists]  SelectedItemPriceLoadedError',
  UnloadPricing = '[Picklists]  UnloadPricing',
  ResetSelectedPicklist = "[Picklists] ResetSelectedPicklist",
  ItemCustomSize = "[Picklists] ItemCustomSize",
  CustomSizeAdded = "[Picklists] CustomSizeAdded",
  CustomSizeError = "[Picklists] CustomSizeError"
}

export class LoadPicklists implements Action {
  readonly type = PicklistsActionTypes.LoadPicklists;
}

export class LoadFlatSystems implements Action {
  readonly type = PicklistsActionTypes.LoadFlatSystems;
}

export class FlatSystemsLoaded implements Action {
  readonly type = PicklistsActionTypes.FlatSystemsLoaded;
  constructor(public payload: any) {}
}

export class FlatSystemsLoadError implements Action {
  readonly type = PicklistsActionTypes.FlatSystemsLoadError;
  constructor(public payload: any) {}
}

export class PicklistsLoadError implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoadError;
  constructor(public payload: any) {}
}

export class PicklistsLoaded implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoaded;
  constructor(public payload: Entity[]) {}
}

export class TakeoffPicklistSelected implements Action {
  readonly type = PicklistsActionTypes.TakeoffPicklistSelected;
  constructor(public payload: string) {}
}

export class LoadPickListParts implements Action {
  readonly type = PicklistsActionTypes.LoadPickListParts;
}

export class PartsLoaded implements Action {
  readonly type = PicklistsActionTypes.PartsLoaded;
  constructor(public payload: TakeoffPartView[]) {}
}

export class PartsLoadedError implements Action {
  readonly type = PicklistsActionTypes.PartsLoadedError;
  constructor(public payload: any) {}
}

export class TakeoffItemSelected implements Action {
  readonly type = PicklistsActionTypes.TakeoffItemSelected;
  constructor(public payload: string) {}
}

export class CreateNewItem implements Action {
  readonly type = PicklistsActionTypes.CreateNewItem;
  constructor(public payload: CreateCustomItemModel) {}
}

export class CustomItemAdded implements Action {
  readonly type = PicklistsActionTypes.CustomItemAdded;
}

export class CreateNewItemError implements Action {
  readonly type = PicklistsActionTypes.CreateNewItemError;
  constructor(public payload: any) {}
}

export class CreateNewBDItem implements Action {
  readonly type = PicklistsActionTypes.CreateNewBDItem;
  constructor(public payload: string) {}
}

export class ItemSizeSelected implements Action {
  readonly type = PicklistsActionTypes.ItemSizeSelected;
  constructor(public size: string, public key: number) {}
}

export class SelectedItemPriceLoaded implements Action {
  readonly type = PicklistsActionTypes.SelectedItemPriceLoaded;
  constructor(public priceData: PricingViewModel, public size: string) {}
}

export class SelectedItemPriceLoadedError implements Action {
  readonly type = PicklistsActionTypes.SelectedItemPriceLoadedError;
  constructor(public payload: any) {}
}

export class UnloadPricing implements Action {
  readonly type = PicklistsActionTypes.UnloadPricing;
}

export class ResetSelectedPicklist implements Action {
  readonly type = PicklistsActionTypes.ResetSelectedPicklist;
}

export class ItemCustomSize implements Action {
  readonly type = PicklistsActionTypes.ItemCustomSize;
  constructor(public size: string) {}
}

export class CustomSizeAdded implements Action {
  readonly type = PicklistsActionTypes.CustomSizeAdded;
  constructor(public sizes: string[], public itemId: string) {}
}

export class CustomSizeError implements Action {
  readonly type = PicklistsActionTypes.CustomSizeError;
  constructor(public payload: any) {}
}


export type PicklistsAction = 
  LoadPicklists 
  | PicklistsLoaded 
  | PicklistsLoadError 
  | LoadFlatSystems
  | FlatSystemsLoaded
  | TakeoffPicklistSelected
  | PartsLoaded
  | PartsLoadedError
  | TakeoffItemSelected
  | CreateNewItem
  | CustomItemAdded
  | CreateNewItemError
  | CreateNewBDItem
  | ItemSizeSelected
  | SelectedItemPriceLoaded
  | SelectedItemPriceLoadedError
  | UnloadPricing
  | ResetSelectedPicklist
  | ItemCustomSize
  | CustomSizeAdded
  | CustomSizeError ;

export const fromPicklistsActions = {
  LoadPicklists,
  PicklistsLoaded,
  PicklistsLoadError,
  LoadFlatSystems,
  FlatSystemsLoaded,
  TakeoffPicklistSelected,
  PartsLoaded,
  PartsLoadedError,
  TakeoffItemSelected,
  CreateNewItem,
  CustomItemAdded,
  CreateNewItemError,
  CreateNewBDItem,
  ItemSizeSelected, 
  SelectedItemPriceLoaded,
  SelectedItemPriceLoadedError,
  UnloadPricing,
  ResetSelectedPicklist,
  ItemCustomSize,
  CustomSizeAdded,
  CustomSizeError

};
