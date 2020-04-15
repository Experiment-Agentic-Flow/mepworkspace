import { Action } from '@ngrx/store';
import { Entity } from './settings-service.reducer';
import { SettingsServiceDto } from '@hcworkspace/settings-service';
import { UserAppDataViewModel } from '../../settings-service/models/user-app-data-model';

export enum SettingsServiceActionTypes {
  LoadUserAppSettings = '[SettingsService] Load UserAppSettings',
  UserAppSettingsLoaded = '[SettingsService] UserAppSettings Loaded',
  UserAppSettingsLoadError = '[SettingsService] SettingsService Load Error',

  SaveUserAppSettings = '[SettingsService] Save UserAppSettings',
  UserAppSettingsSaved = '[SettingsService] UserAppSettings Saved',
  UserAppSettingsSaveError = '[SettingsService] UserAppSettings Save Error',
}


export class LoadUserAppSettings implements Action {
  readonly type = SettingsServiceActionTypes.LoadUserAppSettings;
}

export class UserAppSettingsLoaded implements Action {
  readonly type = SettingsServiceActionTypes.UserAppSettingsLoaded;
  constructor(public payload: SettingsServiceDto) { }
}

export class UserAppSettingsLoadError implements Action {
  readonly type = SettingsServiceActionTypes.UserAppSettingsLoadError;
  constructor(public payload: any) { }
}

export class SaveUserAppSettings implements Action {
  readonly type = SettingsServiceActionTypes.SaveUserAppSettings;
  constructor(public payload: UserAppDataViewModel) { }
}

export class UserAppSettingsSaved implements Action {
  readonly type = SettingsServiceActionTypes.UserAppSettingsSaved;
  constructor(public payload: SettingsServiceDto) { }
}

export class UserAppSettingsSaveError implements Action {
  readonly type = SettingsServiceActionTypes.UserAppSettingsSaveError;
  constructor(public payload: any) { }
}

export type SettingsServiceAction = LoadUserAppSettings | UserAppSettingsLoaded |
  UserAppSettingsLoadError | SaveUserAppSettings |
  UserAppSettingsSaved | UserAppSettingsSaveError;

export const fromSettingsServiceActions = {
  LoadUserAppSettings,
  UserAppSettingsLoaded,
  UserAppSettingsLoadError,

  SaveUserAppSettings,
  UserAppSettingsSaved,
  UserAppSettingsSaveError
};
