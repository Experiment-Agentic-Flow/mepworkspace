import { TakeoffPartView } from './../../../ticksheet/models/takeoffPart.model';
import { Action } from '@ngrx/store';
import { Configure } from './configure.reducer';
import { FlatConfigView } from '../../../ticksheet/models/flatConfig.model';

export enum ConfigureActionTypes {
  LoadConfigure = '[Configure] Load Configure',
  ConfigureLoaded = '[Configure] Configure Loaded',
  ConfigureLoadError = '[Configure] Configure Load Error',
  LoadConfigureFlat = '[Configure] Load Configure Flat',
  ConfigureLoadedFlat = '[Configure] Configure Loaded Flat',
  ConfigureLoadErrorFlat = '[Configure] Configure Load Error Flat',
  CreateConfigure = '[Configure] Create Configure',
  ConfigureCreateError = '[Configure] Configure Create Error',
  ConfigureCreated = '[Configure] Configure Created',
  EditConfigure = '[Configure] Configure Edit',
  EditConfigureError = '[Configure] Configure Edit Error',
  ConfigureEdited = '[Configure] Configure Edited',
  ConfigureEditedError = '[Configure] Configure Edited Error',
  ConfigureDelete = '[Configure] Configure Delete',
  ConfigureDeleted = '[Configure] Configure Deleted',
  ConfigureDeleteError = '[Configure] Configure Delete Error',
  SystemMaterialSelected = '[Configure] SystemMaterialSelected',
  LoadSystemMaterialParts = '[Configure] LoadSystemMaterialParts',
  SystemMaterialPartsLoaded = '[Configure] SystemMaterialPartsLoaded',
  SystemMaterialPartsLoadError = '[Configure] SystemMaterialPartsLoadError',
  TakeoffItemSelected = '[Configure] TakeoffItemSelected',
  ResetSelectedMaterial = '[Configure] ResetSelectedMaterial'
}

export class LoadConfigure implements Action {
  readonly type = ConfigureActionTypes.LoadConfigure;
  constructor( public estimateId: string){}
}

export class ConfigureLoadError implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoadError;
  constructor(public payload: any) {}
}

export class ConfigureLoaded implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoaded;
  constructor(public payload: Configure[]) {}
}



export class LoadConfigureFlat implements Action {
  readonly type = ConfigureActionTypes.LoadConfigureFlat;
  constructor( public estimateId: string){}
}

export class ConfigureLoadErrorFlat implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoadErrorFlat;
  constructor(public payload: any) {}
}

export class ConfigureLoadedFlat implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoadedFlat;
  constructor(public payload: FlatConfigView[]) {}
}

export class CreateConfigure implements Action {
  readonly type = ConfigureActionTypes.CreateConfigure;
  constructor(public payload: Configure) {}
}

export class ConfigureCreateError implements Action {
  readonly type = ConfigureActionTypes.ConfigureCreateError;
  constructor(public payload: any) {}
}


export class ConfigureCreated implements Action {
  readonly type = ConfigureActionTypes.ConfigureCreated;
  constructor(public payload: Configure) {}
}

export class ConfigureDelete implements Action {
  readonly type = ConfigureActionTypes.ConfigureDelete;
  constructor(public configureId: string) {}
}
 
export class ConfigureDeleted implements Action {
  readonly type = ConfigureActionTypes.ConfigureDeleted; 
}


export class ConfigureDeleteError implements Action {
  readonly type = ConfigureActionTypes.ConfigureDeleteError;
  constructor(public payload: any) {}
}

export class EditConfigure implements Action {
  readonly type = ConfigureActionTypes.EditConfigure;
  constructor(public payload: Configure) {}
}

export class EditConfigureError implements Action {
  readonly type = ConfigureActionTypes.EditConfigureError;
  constructor(public payload: any) {}
}

export class ConfigureEdited implements Action {
  readonly type = ConfigureActionTypes.ConfigureEdited;
}

export class ConfigureEditedError implements Action {
  readonly type = ConfigureActionTypes.ConfigureEditedError;
  constructor(public payload: any) {}
}

export class SystemMaterialSelected implements Action {
  readonly type = ConfigureActionTypes.SystemMaterialSelected;
  constructor(public id: string) {} // materialJointId
}

export class LoadSystemMaterialParts implements Action {
  readonly type = ConfigureActionTypes.LoadSystemMaterialParts;
  constructor(public id: string) {} // materialJointId
}

export class SystemMaterialPartsLoaded implements Action {
  readonly type = ConfigureActionTypes.SystemMaterialPartsLoaded;
  constructor(public payload: TakeoffPartView[]) {}
}

export class SystemMaterialPartsLoadError implements Action {
  readonly type = ConfigureActionTypes.SystemMaterialPartsLoadError;
  constructor(public payload: any) {}
}

export class TakeoffItemSelected implements Action {
  readonly type = ConfigureActionTypes.TakeoffItemSelected;
  constructor(public id: string) {}  // fittingentryid
}

export class ResetSelectedMaterial implements Action {
  readonly type = ConfigureActionTypes.ResetSelectedMaterial;
}

export type ConfigureAction =
  | LoadConfigure
  | ConfigureLoaded
  | ConfigureLoadError
  | LoadConfigureFlat
  | ConfigureLoadedFlat
  | ConfigureLoadErrorFlat
  | CreateConfigure
  | ConfigureCreateError
  | ConfigureCreated
  | ConfigureDelete
  | ConfigureDeleted
  | ConfigureDeleteError 
  | EditConfigure
  | EditConfigureError
  | ConfigureEdited
  | ConfigureEditedError
  | SystemMaterialSelected
  | LoadSystemMaterialParts
  | SystemMaterialPartsLoaded
  | SystemMaterialPartsLoadError
  | TakeoffItemSelected
  | ResetSelectedMaterial

export const fromConfigureActions = {
  LoadConfigure,
  ConfigureLoaded,
  ConfigureLoadError,
  LoadConfigureFlat,
  ConfigureLoadedFlat,
  ConfigureLoadErrorFlat,
  CreateConfigure,
  ConfigureCreateError,
  ConfigureCreated,
  ConfigureDelete,
  ConfigureDeleted,
  ConfigureDeleteError,
  EditConfigure,
  EditConfigureError,
  ConfigureEdited,
  ConfigureEditedError,
  SystemMaterialSelected,
  LoadSystemMaterialParts,
  SystemMaterialPartsLoaded,
  SystemMaterialPartsLoadError,
  TakeoffItemSelected,
  ResetSelectedMaterial
};
