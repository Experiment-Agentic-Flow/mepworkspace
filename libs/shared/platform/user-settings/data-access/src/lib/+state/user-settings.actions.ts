import { Action, createAction, props } from '@ngrx/store';

export enum UserSettingsActionTypes {
  LoadUserSettings = '[UserSettings] Load User Settings',
  LoadUserSettingsSuccess = '[UserSettings] User Settings Loaded',
  LoadUserSettingsFailure = '[UserSettings] User Settings Load Error',

  SaveUserSettings = '[UserSettings] Save User Settings',
  SaveUserSettingsSuccess = '[UserSettings] User Settings Saved',
  SaveUserSettingsFailure = '[UserSettings] User Settings Save Error',

  UpdateUserSettings = '[UserSettings] Update User Settings',
  UpdateUserSettingsSuccess = '[UserSettings] User Settings Updated',
  UpdateUserSettingsFailure = '[UserSettings] User Settings Update Error',
}

export const LoadUserSettings = createAction(UserSettingsActionTypes.LoadUserSettings);

export class RequestLoadUserSettings implements Action {
  readonly type = UserSettingsActionTypes.LoadUserSettings;
}

export const LoadUserSettingsSuccess = createAction(  UserSettingsActionTypes.LoadUserSettingsSuccess,  props<{ payload: any }>());

export const LoadUserSettingsFailure = createAction(UserSettingsActionTypes.LoadUserSettingsFailure, props<any>());

export const SaveUserSettings = createAction(UserSettingsActionTypes.SaveUserSettings, props<{ payload: any }>());

export const SaveUserSettingsSuccess = createAction(UserSettingsActionTypes.SaveUserSettingsSuccess, props<{ payload: any }>());

export const SaveUserSettingsFailure = createAction(UserSettingsActionTypes.SaveUserSettingsFailure, props<any>());

export const UpdateUserSettings = createAction(UserSettingsActionTypes.UpdateUserSettings, props<{ propertyPath: string, payload: any }>());

export const UpdateUserSettingsSuccess = createAction(UserSettingsActionTypes.UpdateUserSettingsSuccess, props<{ payload: any }>());

export const UpdateUserSettingsFailure = createAction(UserSettingsActionTypes.UpdateUserSettingsFailure, props<any>());