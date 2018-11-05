import { Action } from '@ngrx/store';
import { Entity } from './configure.reducer';

export enum ConfigureActionTypes {
  LoadConfigure = '[Configure] Load Configure',
  ConfigureLoaded = '[Configure] Configure Loaded',
  ConfigureLoadError = '[Configure] Configure Load Error'
}

export class LoadConfigure implements Action {
  readonly type = ConfigureActionTypes.LoadConfigure;
}

export class ConfigureLoadError implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoadError;
  constructor(public payload: any) {}
}

export class ConfigureLoaded implements Action {
  readonly type = ConfigureActionTypes.ConfigureLoaded;
  constructor(public payload: Entity[]) {}
}

export type ConfigureAction =
  | LoadConfigure
  | ConfigureLoaded
  | ConfigureLoadError;

export const fromConfigureActions = {
  LoadConfigure,
  ConfigureLoaded,
  ConfigureLoadError
};
