import { Action } from '@ngrx/store';
import { SystemSetupViewModel, PickListSetupViewModel } from './picklists.reducer';
import {  CustomSizeData } from '../../item/models/picklist.model';
import { PricingViewModel } from '../../item/models/pricingview-model';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';
import { CreateJobItemModel } from '../../ticksheet/models/newitem-model';

export enum PicklistsActionTypes {
  LoadPicklists = '[Picklists] Load Picklists',
  PicklistsLoaded = '[Picklists] Picklists Loaded',
  PicklistsLoadError = '[Picklists] Picklists Load Error',
  LoadPicklistsForTenant = '[Picklists] Load Picklists for Tenant',
  PicklistsLoadedForTenant = '[Picklists] Picklists Loaded for Tenant',
  PicklistsLoadErrorForTenant = '[Picklists] Picklists Load Error for Tenant',
  CreateSystem = '[Picklistsl] Create  System',
  CreateSystemCreateError = '[Picklists] System Create Error',
  CreateSystemCreated = '[Picklists] System Created',
  //CreateSystemCreatedError = '[Picklists] System Created Error',
  DeleteSystem = '[Picklists] Delete System',
  DeleteSystemDeleted = '[Picklists] System Deleted',
  DeleteSystemDeleteError = '[Picklists] System Delete Error',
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
  InitializeSize = '[Picklists]  InitializeSize',
  SelectedItemPriceLoaded = '[Picklists]  SelectedItemPriceLoaded',
  SelectedItemPriceLoadedError = '[Picklists]  SelectedItemPriceLoadedError',
  UnloadPricing = '[Picklists]  UnloadPricing',
  ResetSelectedPicklist = "[Picklists] ResetSelectedPicklist",
  ItemCustomSize = "[Picklists] ItemCustomSize",
  CustomSizeAdded = "[Picklists] CustomSizeAdded",
  CustomSizeError = "[Picklists] CustomSizeError",
  SetItemSizeList = "[Picklists] SetItemSizeList",
  CreateNewJobItem = "[Picklists] CreateNewJobItem",
  StartSpinnerForGettingPricing = "[Picklists] StartSpinnerForGettingPricing"
}

//Begin load systems and picklists
//used in Picklists menu to show the user's saved systems and picklists
export class LoadPicklists implements Action {
  readonly type = PicklistsActionTypes.LoadPicklists;
}
export class PicklistsLoaded implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoaded;
  constructor(public payload: SystemSetupViewModel[]) { }
}

export class PicklistsLoadError implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoadError;
  constructor(public payload: any) { }
}
//Begin load systems and picklists

//Begin Load Picklists for Tenant
//used in Picklists Menu when adding a new Picklist
export class LoadPicklistsForTenant implements Action {
  readonly type = PicklistsActionTypes.LoadPicklistsForTenant;
}

export class PicklistsLoadedForTenant implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoadedForTenant;
  constructor(public payload: PickListSetupViewModel[]) { }
}

export class PicklistsLoadErrorForTenant implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoadErrorForTenant;
  constructor(public payload: PickListSetupViewModel[]) { }
}
//End Load Picklists for Tenant

//Begin Create System
export class CreateSystem implements Action {
  readonly type = PicklistsActionTypes.CreateSystem;
  constructor(public payload: SystemSetupViewModel[]) { }
}

export class CreateSystemCreated implements Action {
  readonly type = PicklistsActionTypes.CreateSystemCreated;
  constructor(public payload: SystemSetupViewModel[]) { }
}

export class CreateSystemCreateError implements Action {
  readonly type = PicklistsActionTypes.CreateSystemCreateError;
  constructor(public payload: any) { }
}
//End Create System

//Begin Delete System
export class DeleteSystem implements Action {
  readonly type = PicklistsActionTypes.DeleteSystem;
  constructor(public payload: SystemSetupViewModel[]) { }
}

export class DeleteSystemDeleted implements Action {
  readonly type = PicklistsActionTypes.DeleteSystemDeleted;
  constructor(public payload: SystemSetupViewModel[]) { }
}


export class DeleteSystemDeleteError implements Action {
  readonly type = PicklistsActionTypes.DeleteSystemDeleteError;
  constructor(public payload: any) { }
}
//End Delete System
export class LoadFlatSystems implements Action {
  readonly type = PicklistsActionTypes.LoadFlatSystems;
}

export class FlatSystemsLoaded implements Action {
  readonly type = PicklistsActionTypes.FlatSystemsLoaded;
  constructor(public payload: any) { }
}

export class FlatSystemsLoadError implements Action {
  readonly type = PicklistsActionTypes.FlatSystemsLoadError;
  constructor(public payload: any) { }
}

export class TakeoffPicklistSelected implements Action {
  readonly type = PicklistsActionTypes.TakeoffPicklistSelected;
  constructor(public payload: string) { }
}

export class LoadPickListParts implements Action {
  readonly type = PicklistsActionTypes.LoadPickListParts;
}

export class PartsLoaded implements Action {
  readonly type = PicklistsActionTypes.PartsLoaded;
  constructor(public payload: TakeoffPartView[]) { }
}

export class PartsLoadedError implements Action {
  readonly type = PicklistsActionTypes.PartsLoadedError;
  constructor(public payload: any) { }
}

export class TakeoffItemSelected implements Action {
  readonly type = PicklistsActionTypes.TakeoffItemSelected;
  constructor(public payload: string) { }
}

export class CreateNewItem implements Action {
  readonly type = PicklistsActionTypes.CreateNewItem;
  constructor(public payload: CreateJobItemModel) { }
}

export class CreateNewJobItem implements Action {
  readonly type = PicklistsActionTypes.CreateNewJobItem;
  constructor(public payload: CreateJobItemModel) { }
}

export class CustomItemAdded implements Action {
  readonly type = PicklistsActionTypes.CustomItemAdded;
  constructor(public payload: string) {}
}

export class CreateNewItemError implements Action {
  readonly type = PicklistsActionTypes.CreateNewItemError;
  constructor(public payload: any) { }
}

export class CreateNewBDItem implements Action {
  readonly type = PicklistsActionTypes.CreateNewBDItem;
  constructor(public payload: string) { }
}

export class ItemSizeSelected implements Action {
  readonly type = PicklistsActionTypes.ItemSizeSelected;
  constructor(public size: string, public key: number) { }
}

export class InitializeSize implements Action {
  readonly type = PicklistsActionTypes.InitializeSize;
  constructor(public size: string) { }
}

export class SelectedItemPriceLoaded implements Action {
  readonly type = PicklistsActionTypes.SelectedItemPriceLoaded;
  constructor(public priceData: PricingViewModel, public size: string) { }
}

export class SelectedItemPriceLoadedError implements Action {
  readonly type = PicklistsActionTypes.SelectedItemPriceLoadedError;
  constructor(public payload: any) { }
}

export class UnloadPricing implements Action {
  readonly type = PicklistsActionTypes.UnloadPricing;
}

export class ResetSelectedPicklist implements Action {
  readonly type = PicklistsActionTypes.ResetSelectedPicklist;
}

export class ItemCustomSize implements Action {
  readonly type = PicklistsActionTypes.ItemCustomSize;
  constructor(public payload: CustomSizeData) {}
}

export class CustomSizeAdded implements Action {
  readonly type = PicklistsActionTypes.CustomSizeAdded;
  constructor(public sizes: string[], public itemId: string) {}
}

export class CustomSizeError implements Action {
  readonly type = PicklistsActionTypes.CustomSizeError;
  constructor(public payload: any) {}
}

export class SetItemSizeList implements Action {
  readonly type = PicklistsActionTypes.SetItemSizeList;
  constructor(public payload: string) {}
}

export class StartSpinnerForGettingPricing implements Action {
  readonly type = PicklistsActionTypes.StartSpinnerForGettingPricing;
  constructor() {}
}

export type PicklistsAction =
  LoadPicklists
  | PicklistsLoaded
  | PicklistsLoadError
  | LoadPicklistsForTenant
  | PicklistsLoadedForTenant
  | PicklistsLoadErrorForTenant
  | CreateSystem
  | CreateSystemCreateError
  | CreateSystemCreated
  | DeleteSystem
  | DeleteSystemDeleted
  | DeleteSystemDeleteError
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
  | InitializeSize
  | SelectedItemPriceLoaded
  | SelectedItemPriceLoadedError
  | UnloadPricing
  | ResetSelectedPicklist
  | ItemCustomSize
  | CustomSizeAdded
  | CreateNewJobItem
  | CustomSizeError
  | SetItemSizeList
  | StartSpinnerForGettingPricing;

export const fromPicklistsActionsTypes = {
  LoadPicklists,
  PicklistsLoaded,
  PicklistsLoadError,
  LoadPicklistsForTenant,
  PicklistsLoadedForTenant,
  PicklistsLoadErrorForTenant,
  CreateSystem,
  CreateSystemCreateError,
  CreateSystemCreated,
  DeleteSystem,
  DeleteSystemDeleted,
  DeleteSystemDeleteError,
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
  InitializeSize,
  SelectedItemPriceLoaded,
  SelectedItemPriceLoadedError,
  UnloadPricing,
  ResetSelectedPicklist,
  ItemCustomSize,
  CustomSizeAdded,
  CreateNewJobItem,
  CustomSizeError,
  SetItemSizeList,
  StartSpinnerForGettingPricing

}