import { Action } from '@ngrx/store';
import { Configure } from './configure.reducer';

export enum ConfigureActionTypes {
  LoadConfigure = '[Configure] Load Configure',
  ConfigureLoaded = '[Configure] Configure Loaded',
  ConfigureLoadError = '[Configure] Configure Load Error',

  CreateConfigure = '[Configure] Create Configure',
  ConfigureCreateError =  '[Configure] Configure Create Error',
  ConfigureCreated = '[Configure] Configure Created',

  ConfigureDelete = '[Configure] Configure Delete',
  ConfigureDeleted = '[Configure] Configure Deleted',
  ConfigureDeleteError = '[Configure] Configure Delete Error'
}

export class LoadConfigure implements Action {
  readonly type = ConfigureActionTypes.LoadConfigure;
  constructor( public configureId: string){}
}

export class ConfigureLoadError implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoadError;
  constructor(public payload: any) {}
}

export class ConfigureLoaded implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoaded;
  constructor(public payload: Configure[]) {}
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
  constructor(public selectedIndex: number, public configureId: string) {}
}
 
export class ConfigureDeleted implements Action {
  readonly type = ConfigureActionTypes.ConfigureDeleted; 
}


export class ConfigureDeleteError implements Action {
  readonly type = ConfigureActionTypes.ConfigureDeleteError;
  constructor(public payload: any) {}
}

export type ConfigureAction =
  | LoadConfigure
  | ConfigureLoaded
  | ConfigureLoadError
  | CreateConfigure
  | ConfigureCreateError
  | ConfigureCreated
  | ConfigureDelete
  | ConfigureDeleted
  | ConfigureDeleteError;

export const fromConfigureActions = {
  LoadConfigure,
  ConfigureLoaded,
  ConfigureLoadError,
  CreateConfigure,
  ConfigureCreateError,
  ConfigureCreated,
  ConfigureDelete,
  ConfigureDeleted,
  ConfigureDeleteError
};
