import { Action } from '@ngrx/store';
import { CosttypeSettings } from './costtypesettings.reducer';
import { CosttypeSettingsDto } from '../../costtypesettings/models/costtypesettings';

export enum CosttypesettingsActionTypes {
  LoadCosttypesettings = '[Costtypesettings] Load Costtypesettings',
  CosttypesettingsLoaded = '[Costtypesettings] Costtypesettings Loaded',
  CosttypesettingsLoadError = '[Costtypesettings] Costtypesettings Load Error',
  CosttypeSettingsEdit = '[Costtypesettings] CosttypeSettings Edit Error',
  CosttypeSettingsEdited = '[CosttypeSettings] CosttypeSettings Edited Error' 
}

export class LoadCosttypesettings implements Action {
  readonly type = CosttypesettingsActionTypes.LoadCosttypesettings;
}

export class CosttypesettingsLoadError implements Action {
  readonly type = CosttypesettingsActionTypes.CosttypesettingsLoadError;
  constructor(public payload: any) {}
}

export class CosttypesettingsLoaded implements Action {
  readonly type = CosttypesettingsActionTypes.CosttypesettingsLoaded;
  constructor(public payload: CosttypeSettings[]) {}
}

export class CosttypeSettingsEdit implements Action {
  readonly type = CosttypesettingsActionTypes.CosttypeSettingsEdit;
  constructor(public payload: CosttypeSettingsDto) {}
}

export class CosttypeSettingsEdited implements Action {
  readonly type = CosttypesettingsActionTypes.CosttypeSettingsEdited;
  constructor(public payload: CosttypeSettingsDto) {}
}

export type CosttypesettingsAction = LoadCosttypesettings | CosttypesettingsLoaded | CosttypesettingsLoadError | CosttypeSettingsEdit | CosttypeSettingsEdited;

export const fromCosttypesettingsActions = {
  LoadCosttypesettings,
  CosttypesettingsLoaded,
  CosttypesettingsLoadError,
  CosttypeSettingsEdit,
  CosttypeSettingsEdited
};
