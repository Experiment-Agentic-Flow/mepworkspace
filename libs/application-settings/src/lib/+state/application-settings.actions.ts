import { Action } from '@ngrx/store';
import { CompanySettings, MeasurementUnits } from '@hcworkspace/data-models/estimate-models';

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

  UpdateCompanySettingsLoading = '[ApplicationSettings] Update Company Settings Loading',

  SetDefaultMeasurementUnits = '[ApplicationSettings] Set Default Measurement Units',
  SaveDefaultMeasurementUnitsSuccess = '[ApplicationSettings] Save Default Measurement Units Success'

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

export class SetDefaultMeasurementUnits implements Action {
  readonly type = AppSettingsActionTypes.SetDefaultMeasurementUnits;
  constructor(public payload: MeasurementUnits) {}
}

export class SaveDefaultMeasurementUnitsSuccess implements Action {
  readonly type = AppSettingsActionTypes.SaveDefaultMeasurementUnitsSuccess;
  constructor(public payload: CompanySettings) {}
}

export type ApplicationSettingsAction =
  | LoadCompanySettings
  | SaveCompanySettings
  | BuildCompanySettings
  | CompanySettingsLoaded
  | ApplicationSettingsError
  | ClearCompanySettings
  | SelectRegionForCompanySettings
  | SetDefaultIndustrySetting
  | SaveCompanyWbsForest
  | SaveCompanyWbsForestSuccess
  | CompanySettingsSaved
  | UpdateCompanySettingsLoading
  | SetDefaultMeasurementUnits
  | SaveDefaultMeasurementUnitsSuccess;
