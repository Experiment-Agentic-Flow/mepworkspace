import { Action } from '@ngrx/store';

export enum ApplicationSettingsActionTypes {
  LoadApplicationSettingss = '[ApplicationSettings] Load ApplicationSettingss',
  
  
}

export class LoadApplicationSettingss implements Action {
  readonly type = ApplicationSettingsActionTypes.LoadApplicationSettingss;
}


export type ApplicationSettingsActions = LoadApplicationSettingss;
