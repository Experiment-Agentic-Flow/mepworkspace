import { Action } from '@ngrx/store';
import { CompanySettings, UserData } from '@hcworkspace/data-models/estimate-models';

export enum AppSettingsActionTypes {
  CompanySettingsLoaded = '[ApplicationSettings] Company Settings Loaded',
  CompanySettingsLoadedSuccess = '[ApplicationSettings] Company Settings Loaded Success',
  LoadCompanySettings = '[ApplicationSettings] Load Company Settings',
  SaveCompanySettings = '[ApplicationSettings] Save Company Settings',
  BuildCompanySettings = '[ApplicationSettings] Build Company Settings',
  ApplicationSettingsError = '[ApplicationSettings] Application Settings Error',
  ClearCompanySettings = '[ApplicationSettings] Clear Company Settings',
  SelectRegionForCompanySetting = '[ApplicationSettings] Select Region For Company Setting',
  SetDefaultIndustrySetting = '[ApplicationSettings] Set Default Industry Setting',
  CompanySettingsSaved = '[ApplicationSettings] Company Settings Saved',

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

export class SaveCompanySettings implements Action {
  readonly type = AppSettingsActionTypes.SaveCompanySettings;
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

export class SelectRegionForCompanySetting implements Action {
  readonly type = AppSettingsActionTypes.SelectRegionForCompanySetting;
}

export class SetDefaultIndustrySetting implements Action {
  readonly type = AppSettingsActionTypes.SetDefaultIndustrySetting;
  constructor(public payload: any) {}
}

export class CompanySettingsSaved implements Action {
  readonly type = AppSettingsActionTypes.CompanySettingsSaved;
  constructor(public payload: CompanySettings) {}
}

export type ApplicationSettingsAction =
  | LoadCompanySettings
  | SaveCompanySettings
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
  | SelectRegionForCompanySetting
  | SetDefaultIndustrySetting
  | CompanySettingsSaved;
