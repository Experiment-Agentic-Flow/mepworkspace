import { Action } from '@ngrx/store';
import { UserData } from '../models/company-settings.model';

export enum AppSettingsActionTypes {
  ApplicationSettingsError = '[ApplicationSettings] Application Settings Error',

  LoadUserAppSettings = '[ApplicationSettings] Load User App Settings',
  UserAppSettingsLoaded = '[ApplicationSettings] User App Settings Loaded',
  UserAppSettingsLoadError = '[ApplicationSettings] User App Settings Load Error',

  SaveUserAppSettings = '[ApplicationSettings] Save User App Settings',
  UserAppSettingsSaved = '[ApplicationSettings] User App Settings Saved',
  UserAppSettingsSaveError = '[ApplicationSettings] User App Settings Save Error',

  ReadyForGainsightCall = '[ApplicationSettings] Ready For Gainsight Call'
}

export class ApplicationSettingsError implements Action {
  readonly type = AppSettingsActionTypes.ApplicationSettingsError;
  constructor(public payload: any) {}
}

export class LoadUserAppSettings implements Action {
  readonly type = AppSettingsActionTypes.LoadUserAppSettings;
}

export class UserAppSettingsLoaded implements Action {
  readonly type = AppSettingsActionTypes.UserAppSettingsLoaded;
  constructor(public payload: UserData) {}
}

export class UserAppSettingsLoadError implements Action {
  readonly type = AppSettingsActionTypes.UserAppSettingsLoadError;
  constructor(public payload: any) {}
}

export class SaveUserAppSettings implements Action {
  readonly type = AppSettingsActionTypes.SaveUserAppSettings;
  constructor(public payload: UserData) {}
}

export class UserAppSettingsSaved implements Action {
  readonly type = AppSettingsActionTypes.UserAppSettingsSaved;
  constructor(public payload: UserData) {}
}

export class UserAppSettingsSaveError implements Action {
  readonly type = AppSettingsActionTypes.UserAppSettingsSaveError;
  constructor(public payload: any) {}
}

export class ReadyForGainsightCall implements Action {
  readonly type = AppSettingsActionTypes.ReadyForGainsightCall;
}

export type ApplicationSettingsAction =
  | ApplicationSettingsError
  | LoadUserAppSettings
  | UserAppSettingsLoaded
  | UserAppSettingsLoadError
  | SaveUserAppSettings
  | UserAppSettingsSaved
  | UserAppSettingsSaveError
  | ReadyForGainsightCall;