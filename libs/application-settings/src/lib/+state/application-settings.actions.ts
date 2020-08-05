import { Action } from '@ngrx/store';
import { CompanySettings, UserData } from '@hcworkspace/data-models/estimate-models';

export enum AppSettingsActionTypes {
  CompanySettingsLoaded = '[ApplicationSettings] Company Settings Loaded',
  CompanySettingsLoadedSuccess = '[ApplicationSettings] Company Settings Loaded Success',
  LoadCompanySettings = '[ApplicationSettings] Load Company Settings',
  AddCompanySettings = '[ApplicationSettings] Add Company Settings',
  BuildCompanySettings = '[ApplicationSettings] Build Company Settings',
  ApplicationSettingsError = '[ApplicationSettings] Application Settings Error',
  ClearCompanySettings = '[ApplicationSettings] Clear Company Settings',
  SelectRegionForAppSetting = '[ApplicationSettings] Select Region For App Setting',

  LoadUserAppSettings = '[ApplicationSettings] Load User App Settings',
  UserAppSettingsLoaded = '[ApplicationSettings] User App Settings Loaded',
  UserAppSettingsLoadError = '[ApplicationSettings] User App Settings Load Error',

  SaveUserAppSettings = '[ApplicationSettings] Save User App Settings',
  UserAppSettingsSaved = '[ApplicationSettings] User App Settings Saved',
  UserAppSettingsSaveError = '[ApplicationSettings] User App Settings Save Error',

  ReadyForGainsightCall = '[ApplicationSettings] Ready For Gainsight Call'
}

export class CompanySettingsLoaded implements Action {
  readonly type = AppSettingsActionTypes.CompanySettingsLoaded;
  constructor(public payload: CompanySettings) {}
}

export class CompanySettingsLoadedSuccess implements Action {
  readonly type = AppSettingsActionTypes.CompanySettingsLoadedSuccess;
  constructor(public payload: CompanySettings) {}
}

export class AddCompanySettings implements Action {
  readonly type = AppSettingsActionTypes.AddCompanySettings;
  constructor(public payload: CompanySettings) {}
}

export class LoadCompanySettings implements Action {
  readonly type = AppSettingsActionTypes.LoadCompanySettings;
}

export class BuildCompanySettings implements Action {
  readonly type = AppSettingsActionTypes.BuildCompanySettings;
  constructor(public payload: CompanySettings) {}
}

export class ClearCompanySettings implements Action {
  readonly type = AppSettingsActionTypes.ClearCompanySettings;
  constructor(public payload: string) {}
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

export class SelectRegionForAppSetting implements Action {
  readonly type = AppSettingsActionTypes.SelectRegionForAppSetting;
}

export type ApplicationSettingsAction =
  | LoadCompanySettings
  | AddCompanySettings
  | BuildCompanySettings
  | CompanySettingsLoaded
  | CompanySettingsLoadedSuccess
  | ApplicationSettingsError
  | ClearCompanySettings
  | LoadUserAppSettings
  | UserAppSettingsLoaded
  | UserAppSettingsLoadError
  | SaveUserAppSettings
  | UserAppSettingsSaved
  | UserAppSettingsSaveError
  | ReadyForGainsightCall
  | SelectRegionForAppSetting;
