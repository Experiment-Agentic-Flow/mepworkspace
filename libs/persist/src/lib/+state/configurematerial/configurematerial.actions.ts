import { Action } from '@ngrx/store';
import { ConfigureMaterialView } from './configurematerial.reducer';
import { FlatConfigMaterialView } from '../../ticksheet/models/flatConfigMaterial.model';
import { TakeoffPartView } from '../../ticksheet/models/takeoffPart.model';

export enum ConfigureMaterialActionTypes {
  LoadConfigureMaterial = '[ConfigureMaterial] Load Configure Material',
  ConfigureMaterialLoaded = '[ConfigureMaterial] Configure  Material Loaded',
  ConfigureMaterialLoadError = '[ConfigureMaterial] Configure  Material Load Error',
  LoadConfigureMaterialFlat = '[ConfigureMaterial] Load Configure  Material Flat',
  ConfigureMaterialLoadedFlat = '[ConfigureMaterial] Configure  Material Loaded Flat',
  ConfigureMaterialLoadErrorFlat = '[ConfigureMaterial] Configure Material Load Error Flat',
  CreateConfigureMaterial  = '[ConfigureMaterial] Create  Material Configure',
  ConfigureMaterialCreateError = '[ConfigureMaterial] Configure  Material Create Error',
  ConfigureMaterialCreated = '[ConfigureMaterial] Configure  Material Created',
  EditConfigureMaterial  = '[ConfigureMaterial] Configure  Material Edit',
  EditConfigureMaterialError = '[ConfigureMaterial] Configure  Material Edit Error',
  ConfigureMaterialEdited = '[ConfigureMaterial] Configure  Material Edited',
  ConfigureMaterialEditedError = '[ConfigureMaterial] Configure  Material Edited Error',
  ConfigureMaterialDelete = '[ConfigureMaterial] Configure  Material Delete',
  ConfigureMaterialDeleted = '[ConfigureMaterial] Configure Material Deleted',
  ConfigureMaterialDeleteError = '[ConfigureMaterial] Configure  Material Delete Error',
  SystemMaterialSelected = '[ConfigureMaterial] SystemMaterialSelected',
  LoadSystemMaterialParts = '[ConfigureMaterial] LoadSystemMaterialParts',
  SystemMaterialPartsLoaded = '[ConfigureMaterial] SystemMaterialPartsLoaded',
  SystemMaterialPartsLoadError = '[ConfigureMaterial] SystemMaterialPartsLoadError',
  TakeoffItemSelected = '[ConfigureMaterial] TakeoffItemSelected',
  ResetSelectedMaterial = '[ConfigureMaterial] ResetSelectedMaterial'
}

export class LoadConfigureMaterial implements Action {
  readonly type = ConfigureMaterialActionTypes.LoadConfigureMaterial;
  constructor( public estimateId: string, public context: string){}
}

export class ConfigureMaterialLoadError implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoadError;
  constructor(public payload: any) {}
}

export class ConfigureMaterialLoaded implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialLoaded;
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
  readonly type = ConfigureMaterialActionTypes.CreateConfigureMaterial ;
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

export class ConfigureMaterialDelete implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialDelete;
  constructor(public configureId: string) {}
}
 
export class ConfigureMaterialDeleted implements Action {
  readonly type = ConfigureMaterialActionTypes.ConfigureMaterialDeleted; 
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

export class SystemMaterialSelected implements Action {
  readonly type = ConfigureMaterialActionTypes.SystemMaterialSelected;
  constructor(public id: string) {} // materialJointId
}

export class LoadSystemMaterialParts implements Action {
  readonly type = ConfigureMaterialActionTypes.LoadSystemMaterialParts;
  constructor(public id: string) {} // materialJointId
}

export class SystemMaterialPartsLoaded implements Action {
  readonly type = ConfigureMaterialActionTypes.SystemMaterialPartsLoaded;
  constructor(public payload: TakeoffPartView[]) {}
}

export class SystemMaterialPartsLoadError implements Action {
  readonly type = ConfigureMaterialActionTypes.SystemMaterialPartsLoadError;
  constructor(public payload: any) {}
}

export class TakeoffItemSelected implements Action {
  readonly type = ConfigureMaterialActionTypes.TakeoffItemSelected;
  constructor(public id: string) {}  // fittingentryid
}

export class ResetSelectedMaterial implements Action {
  readonly type = ConfigureMaterialActionTypes.ResetSelectedMaterial;
}

export type ConfigureMaterialAction =
  | LoadConfigureMaterial 
  | ConfigureMaterialLoaded
  | ConfigureMaterialLoadError
  | LoadConfigureMaterialFlat
  | ConfigureMaterialLoadedFlat
  | ConfigureMaterialLoadErrorFlat
  | CreateConfigureMaterial 
  | ConfigureMaterialCreateError
  | ConfigureMaterialCreated
  | ConfigureMaterialDelete
  | ConfigureMaterialDeleted
  | ConfigureMaterialDeleteError 
  | EditConfigureMaterial 
  | EditConfigureMaterialError
  | ConfigureMaterialEdited
  | ConfigureMaterialEditedError
  | SystemMaterialSelected
  | LoadSystemMaterialParts
  | SystemMaterialPartsLoaded
  | TakeoffItemSelected
  | ResetSelectedMaterial



export const fromConfigureActions = {
  LoadConfigureMaterial,
  ConfigureMaterialLoaded,
  ConfigureMaterialLoadError,
  LoadConfigureMaterialFlat,
  ConfigureMaterialLoadedFlat,
  ConfigureMaterialLoadErrorFlat,
  CreateConfigureMaterial,
  ConfigureMaterialCreateError,
  ConfigureMaterialCreated,
  ConfigureMaterialDelete,
  ConfigureMaterialDeleted,
  ConfigureMaterialDeleteError,
  EditConfigureMaterial,
  EditConfigureMaterialError,
  ConfigureMaterialEdited,
  ConfigureMaterialEditedError,
  SystemMaterialSelected,
  LoadSystemMaterialParts,
  SystemMaterialPartsLoaded,
  TakeoffItemSelected,
  ResetSelectedMaterial
};
