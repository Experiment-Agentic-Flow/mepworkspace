import { Action } from '@ngrx/store';
import { CompanySettings, UserData } from '@hcworkspace/data-models/estimate-models';

export enum AppSettingsActionTypes {
  CompanySettingsLoaded = '[ApplicationSettings] Company Settings Loaded',
  LoadCompanySettings = '[ApplicationSettings] Load Company Settings',
  SaveCompanySettings = '[ApplicationSettings] Save Company Settings',
  BuildCompanySettings = '[ApplicationSettings] Build Company Settings',
  ApplicationSettingsError = '[ApplicationSettings] Application Settings Error',
  ClearCompanySettings = '[ApplicationSettings] Clear Company Settings',
  SelectRegionForCompanySettings = '[ApplicationSettings] Select Region For Company Settings',
  SetDefaultIndustrySetting = '[ApplicationSettings] Set Default Industry Setting',
  SaveCompanyWbsForest = '[ApplicationSettings] Save Company Wbs Forest',
  SaveCompanyWbsForestSuccess = '[ApplicationSettings] Save Company Wbs Forest Success',
  CompanySettingsSaved = '[ApplicationSettings] Company Settings Saved',

  LoadUserAppSettings = '[ApplicationSettings] Load User App Settings',
  UserAppSettingsLoaded = '[ApplicationSettings] User App Settings Loaded',
  UserAppSettingsLoadError = '[ApplicationSettings] User App Settings Load Error',

  SaveUserAppSettings = '[ApplicationSettings] Save User App Settings',
  UserAppSettingsSaved = '[ApplicationSettings] User App Settings Saved',
  UserAppSettingsSaveError = '[ApplicationSettings] User App Settings Save Error',

  UpdateCompanySettingsLoading = '[ApplicationSettings] Update Company Settings Loading',
  
  NavigateToEstimates = '[ApplicationSettings] Navigate to estimates'
}

export class CompanySettingsLoaded implements Action {
  readonly type = AppSettingsActionTypes.CompanySettingsLoaded;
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

export class SelectRegionForCompanySettings implements Action {
  readonly type = AppSettingsActionTypes.SelectRegionForCompanySettings;
}

export class SetDefaultIndustrySetting implements Action {
  readonly type = AppSettingsActionTypes.SetDefaultIndustrySetting;
  constructor(public payload: any) {}
}

export class SaveCompanyWbsForest implements Action {
  readonly type = AppSettingsActionTypes.SaveCompanyWbsForest;
  constructor(public payload: CompanySettings) {}
}

export class SaveCompanyWbsForestSuccess implements Action {
  readonly type = AppSettingsActionTypes.SaveCompanyWbsForestSuccess;
  constructor(public payload: CompanySettings) {}
}

export class CompanySettingsSaved implements Action {
  readonly type = AppSettingsActionTypes.CompanySettingsSaved;
  constructor(public payload: CompanySettings) {}
}

export class UpdateCompanySettingsLoading implements Action {
  readonly type = AppSettingsActionTypes.UpdateCompanySettingsLoading;
  constructor(public payload: boolean) {}
}

export class NavigateToEstimates implements Action {
  readonly type = AppSettingsActionTypes.NavigateToEstimates;
}

export type ApplicationSettingsAction =
  | LoadCompanySettings
  | SaveCompanySettings
  | BuildCompanySettings
  | CompanySettingsLoaded
  | ApplicationSettingsError
  | ClearCompanySettings
  | LoadUserAppSettings
  | UserAppSettingsLoaded
  | UserAppSettingsLoadError
  | SaveUserAppSettings
  | UserAppSettingsSaved
  | UserAppSettingsSaveError
  | SelectRegionForCompanySettings
  | SetDefaultIndustrySetting
  | SaveCompanyWbsForest
  | SaveCompanyWbsForestSuccess
  | CompanySettingsSaved
  | UpdateCompanySettingsLoading
  | NavigateToEstimates;
