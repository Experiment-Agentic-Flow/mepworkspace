import { CustomItem } from './../../ticksheet/models/customItemModel';
import { PricingViewModel } from './../../item/models/pricingview-model';
import { Action } from '@ngrx/store';
import { ConfigureMaterialView } from './configurematerial.reducer';
import { FlatConfigMaterialView } from '../../ticksheet/models/flatConfigMaterial.model';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';
import { ConfigureItemView } from '@hcworkspace/persist';

export enum ConfigureMaterialActionTypes {
  LoadConfigureMaterialByEstimate = '[ConfigureMaterial] Load Configure Material By Estimate',
  ConfigureMaterialLoadedByEstimate = '[ConfigureMaterial] Configure  Material Loaded  By Estimate',
  ConfigureMaterialLoadByEstimateError = '[ConfigureMaterial] Configure  Material  By Estimate Load Error',
  LoadConfigureMaterialByContext = '[ConfigureMaterial] Load Configure Material By Context',
  ConfigureMaterialLoadedByContext = '[ConfigureMaterial] Configure  Material Loaded By Context',
  ConfigureMaterialLoadByContextError = '[ConfigureMaterial] Configure Material Load Error By Context',
  LoadConfigureMaterialFlat = '[ConfigureMaterial] Load Configure  Material Flat',
  ConfigureMaterialLoadedFlat = '[ConfigureMaterial] Configure  Material Loaded Flat',
  ConfigureMaterialLoadErrorFlat = '[ConfigureMaterial] Configure Material Load Error Flat',
  CreateConfigureMaterial = '[ConfigureMaterial] Create  Material Configure',
  ConfigureMaterialCreateError = '[ConfigureMaterial] Configure  Material Create Error',
  ConfigureMaterialCreated = '[ConfigureMaterial] Configure  Material Created',
  ConfigureMaterialCreatedError = '[ConfigureMaterial] Configure  Material Created Error',
  EditConfigureMaterial = '[ConfigureMaterial] Configure  Material Edit',
  EditConfigureMaterialError = '[ConfigureMaterial] Configure  Material Edit Error',
  ConfigureMaterialEdited = '[ConfigureMaterial] Configure  Material Edited',
  ConfigureMaterialEditedError = '[ConfigureMaterial] Configure  Material Edited Error',
  ConfigureMaterialDelete = '[ConfigureMaterial] Configure  Material Delete',
  ConfigureMaterialDeleted = '[ConfigureMaterial] Configure Material Deleted',
  ConfigureMaterialDeleteError = '[ConfigureMaterial] Configure  Material Delete Error',
  ConfigureMaterialSelected = '[ConfigureMaterial] ConfigureMaterialSelected',
  LoadConfigureMaterialParts = '[ConfigureMaterial] LoadConfigureMaterialParts',
  ConfigureMaterialPartsLoaded = '[ConfigureMaterial] ConfigureMaterialPartsLoaded',
  ConfigureMaterialPartsLoadError = '[ConfigureMaterial] ConfigureMaterialPartsLoadError',
  LoadConfigureItemByContext = '[ConfigureMaterial] Load Configure Item By Context',
  ConfigureItemLoadedByContext = '[ConfigureMaterial] Configure Item Loaded By Context',
  ConfigureItemLoadByContextError = '[ConfigureMaterial] Configure Item Load By Context Error',
  TakeoffItemSelected = '[ConfigureMaterial] TakeoffItemSelected',
  ResetSelectedMaterial = '[ConfigureMaterial] ResetSelectedMaterial',
  ItemSizeSelected = '[ConfigureMaterial] ItemSizeSelected',
  SelectedItemPriceLoaded = '[ConfigureMaterial] SelectedItemPriceLoaded',
  SelectedItemPriceLoadedError = '[ConfigureMaterial] SelectedItemPriceLoadedError',
  UnloadPricing = '[ConfigureMaterial] UnloadPricing',
  CreateNewItem = '[ConfigureMaterial] CreateNewItem',
  CustomItemAdded = '[ConfigureMaterial] CustomItemAdded',
  CreateNewItemError = '[ConfigureMaterial]  CreateNewItemError',
  CreateNewBDItem = '[ConfigureMaterial] CreateNewBDItem',
  CreateNewBDItemError = '[ConfigureMaterial]  CreateNewBDItemError'//,
  ReloadConfigureMaterialForEstimate = '[ConfigureMaterial] ReloadConfigureMaterialForEstimate'
}

export class LoadConfigureMaterialByEstimate implements Action {
  readonly type = ConfigureMaterialActionTypes.LoadConfigureMaterialByEstimate;
  constructor( public estimateId: string, public context: string){}
}

export class ConfigureMaterialLoadByEstimateError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoadByEstimateError;
  constructor(public payload: any) {}
}

export class ConfigureMaterialLoadedByEstimate implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoadedByEstimate;
  constructor(public payload: ConfigureMaterialView []) {}
}


export class LoadConfigureMaterialByContext implements Action {
  readonly type = ConfigureMaterialActionTypes.LoadConfigureMaterialByContext;
  constructor(public context: string){}
}

export class ConfigureMaterialLoadByContextError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoadByContextError;
  constructor(public payload: any) {}
}

export class ConfigureMaterialLoadedByContext implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoadedByContext;
  constructor(public payload: ConfigureMaterialView []) {}
}

export class LoadConfigureMaterialFlat implements Action {
  readonly type = ConfigureMaterialActionTypes.LoadConfigureMaterialFlat;
  constructor( public estimateId: string){}
}

export class ConfigureMaterialLoadErrorFlat implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoadErrorFlat;
  constructor(public payload: any) {}
}

export class ConfigureMaterialLoadedFlat implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoadedFlat;
  constructor(public payload: FlatConfigMaterialView[]) {}
}

export class CreateConfigureMaterial implements Action {
  readonly type = ConfigureMaterialActionTypes.CreateConfigureMaterial;
  constructor(public payload: ConfigureMaterialView ) {}
}

export class ConfigureMaterialCreateError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialCreateError;
  constructor(public payload: any) {}
}


export class ConfigureMaterialCreated implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialCreated;
  constructor(public payload: ConfigureMaterialView ) {}
}

export class ConfigureMaterialCreatedError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialCreatedError;
  constructor(public payload: any) {}
}

export class ConfigureMaterialDelete implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialDelete;
  constructor(public configureId: string) {}
}
 
export class ConfigureMaterialDeleted implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialDeleted; 
  constructor(public configureId: string) {}
}


export class ConfigureMaterialDeleteError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialDeleteError;
  constructor(public payload: any) {}
}

export class EditConfigureMaterial implements Action {
  readonly type = ConfigureMaterialActionTypes.EditConfigureMaterial;
  constructor(public payload: ConfigureMaterialView ) {}
}

export class EditConfigureMaterialError implements Action {
  readonly type = ConfigureMaterialActionTypes.EditConfigureMaterialError;
  constructor(public payload: any) {}
}

export class ConfigureMaterialEdited implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialEdited;
}

export class ConfigureMaterialEditedError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialEditedError;
  constructor(public payload: any) {}
}

export class ConfigureMaterialSelected implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialSelected;
  constructor(public configureMaterialId: string, public materialJointId: string) {} // materialJointId
}

export class LoadConfigureMaterialParts implements Action {
  readonly type = ConfigureMaterialActionTypes.LoadConfigureMaterialParts;
  constructor(public id: string) {} // materialJointId
}

export class ConfigureMaterialPartsLoaded implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialPartsLoaded;
  constructor(public payload: TakeoffPartView[]) {}
}

export class ConfigureMaterialPartsLoadError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialPartsLoadError;
  constructor(public payload: any) {}
}

export class LoadConfigureItemByContext implements Action {
  readonly type = ConfigureMaterialActionTypes.LoadConfigureItemByContext;
  constructor(public context: string) {} // materialJointId
}

export class ConfigureItemLoadedByContext implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureItemLoadedByContext;
  constructor(public payload: ConfigureItemView[]) {}
}

export class ConfigureItemLoadByContextError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureItemLoadByContextError;
  constructor(public payload: any) {}
}

export class TakeoffItemSelected implements Action {
  readonly type = ConfigureMaterialActionTypes.TakeoffItemSelected;
  constructor(public id: string) {}  // fittingentryid
}

export class ResetSelectedMaterial implements Action {
  readonly type = ConfigureMaterialActionTypes.ResetSelectedMaterial;
}

export class ItemSizeSelected implements Action {
  readonly type = ConfigureMaterialActionTypes.ItemSizeSelected;
  constructor(public size: string, public key: number) {}
}

export class SelectedItemPriceLoaded implements Action {
  readonly type = ConfigureMaterialActionTypes.SelectedItemPriceLoaded;
  constructor(public priceData: PricingViewModel, public size: string) {}
}

export class SelectedItemPriceLoadedError implements Action {
  readonly type = ConfigureMaterialActionTypes.SelectedItemPriceLoadedError;
  constructor(public payload: any) {}
}

export class UnloadPricing implements Action {
  readonly type = ConfigureMaterialActionTypes.UnloadPricing;
}

export class CreateNewItem implements Action {
  readonly type = ConfigureMaterialActionTypes.CreateNewItem;
  constructor(public payload: CustomItem) {}
}

export class CustomItemAdded implements Action {
  readonly type = ConfigureMaterialActionTypes.CustomItemAdded;
}

export class CreateNewItemError implements Action {
  readonly type = ConfigureMaterialActionTypes.CreateNewItemError;
  constructor(public payload: any) {}
}

export class CreateNewBDItem implements Action {
  readonly type = ConfigureMaterialActionTypes.CreateNewBDItem;
  constructor(public fittingEntryId: string) {}
}

export class CreateNewBDItemError implements Action {
  readonly type = ConfigureMaterialActionTypes.CreateNewBDItemError;
  constructor(public payload: any) {}
}

export class ReloadConfigureMaterialForEstimate implements Action {
  readonly type = ConfigureMaterialActionTypes.ReloadConfigureMaterialForEstimate;
}

export type ConfigureMaterialAction =
  | LoadConfigureMaterialByEstimate 
  | ConfigureMaterialLoadedByEstimate 
  | ConfigureMaterialLoadByEstimateError 
  | LoadConfigureMaterialByContext
  | ConfigureMaterialLoadedByContext
  | ConfigureMaterialLoadByContextError
  | LoadConfigureMaterialFlat
  | ConfigureMaterialLoadedFlat
  | ConfigureMaterialLoadErrorFlat
  | CreateConfigureMaterial 
  | ConfigureMaterialCreateError
  | ConfigureMaterialCreated
  | ConfigureMaterialCreatedError
  | ConfigureMaterialDelete
  | ConfigureMaterialDeleted
  | ConfigureMaterialDeleteError 
  | EditConfigureMaterial 
  | EditConfigureMaterialError
  | ConfigureMaterialEdited
  | ConfigureMaterialEditedError
  | ConfigureMaterialSelected
  | LoadConfigureMaterialParts
  | ConfigureMaterialPartsLoadError
  | ConfigureMaterialPartsLoaded
  | LoadConfigureItemByContext
  | ConfigureItemLoadedByContext
  | ConfigureItemLoadByContextError 
  | TakeoffItemSelected
  | ResetSelectedMaterial
  | ItemSizeSelected
  | SelectedItemPriceLoaded
  | SelectedItemPriceLoadedError
  | UnloadPricing
  | CreateNewItem
  | CustomItemAdded
  | CreateNewItemError
  | CreateNewBDItem
  | CreateNewBDItemError
  | ReloadConfigureMaterialForEstimate

export const fromConfigureActions = {
  LoadConfigureMaterialByEstimate ,
  ConfigureMaterialLoadedByEstimate ,
  ConfigureMaterialLoadByEstimateError ,
  LoadConfigureMaterialByContext,
  ConfigureMaterialLoadedByContext,
  ConfigureMaterialLoadByContextError,
  LoadConfigureMaterialFlat,
  ConfigureMaterialLoadedFlat,
  ConfigureMaterialLoadErrorFlat,
  CreateConfigureMaterial,
  ConfigureMaterialCreateError,
  ConfigureMaterialCreated,
  ConfigureMaterialCreatedError,
  ConfigureMaterialDelete,
  ConfigureMaterialDeleted,
  ConfigureMaterialDeleteError,
  EditConfigureMaterial,
  EditConfigureMaterialError,
  ConfigureMaterialEdited,
  ConfigureMaterialEditedError,
  ConfigureMaterialSelected,
  LoadConfigureMaterialParts,
  ConfigureMaterialPartsLoaded,
  ConfigureMaterialPartsLoadError,
  LoadConfigureItemByContext,
  ConfigureItemLoadedByContext,
  ConfigureItemLoadByContextError,
  TakeoffItemSelected,
  ResetSelectedMaterial,
  ItemSizeSelected, 
  SelectedItemPriceLoaded,
  SelectedItemPriceLoadedError,
  UnloadPricing,
  CreateNewItem,
  CustomItemAdded,
  CreateNewItemError,
  CreateNewBDItem,
  CreateNewBDItemError
  CreateNewItemError,
  ReloadConfigureMaterialForEstimate
};
