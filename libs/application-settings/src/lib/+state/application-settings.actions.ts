import { Action } from '@ngrx/store';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

export enum AppSettingsActionTypes {
  CompanySettingsLoaded = '[ApplicationSettings] Company Settings Loaded',
  CompanySettingsLoadedSuccess = '[ApplicationSettings] Company Settings Loaded Success',
  LoadCompanySettings = '[ApplicationSettings] Load Company Settings',
  AddCompanySettings = '[ApplicationSettings] Add Company Settings',
  BuildCompanySettings = '[ApplicationSettings] Build Company Settings',
  ApplicationSettingsError = '[ApplicationSettings] Application Settings Error'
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
  constructor(public payload: string) {}
}

export class BuildCompanySettings implements Action {
  readonly type = AppSettingsActionTypes.BuildCompanySettings;
  constructor(public payload: CompanySettings) {}
}

export class ApplicationSettingsError implements Action {
  readonly type = AppSettingsActionTypes.ApplicationSettingsError;
  constructor(public payload: any) {}
}

export type ApplicationSettingsAction =
  | LoadCompanySettings
  | AddCompanySettings
  | BuildCompanySettings
  | CompanySettingsLoaded
  | CompanySettingsLoadedSuccess
  | ApplicationSettingsError;
