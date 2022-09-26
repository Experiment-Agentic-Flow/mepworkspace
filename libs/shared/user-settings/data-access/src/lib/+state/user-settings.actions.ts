import { Action, createAction, props } from '@ngrx/store';
import { UserAppData, KeyboardShortcuts } from '@hcworkspace/shared-estimating-canvas-user-settings-model';
import { UserSettingsData } from '@hcworkspace/shared/user-settings/model';

export enum UserSettingsActionTypes {
  LoadUserSettings = '[Settings] Load User Settings',
  LoadUserSettingsSuccess = '[Settings] User Settings Loaded',
  LoadUserSettingsFailure = '[Settings] User Settings Load Error',

  SaveUserSettings = '[Settings] Save User Settings',
  SaveUserSettingsSuccess = '[Settings] User Settings Saved',
  SaveUserSettingsFailure = '[Settings] User Settings Save Error',
}

export const LoadUserSettings = createAction(UserSettingsActionTypes.LoadUserSettings);

export class RequestLoadUserSettings implements Action {
  readonly type = UserSettingsActionTypes.LoadUserSettings;
}

export const LoadUserSettingsSuccess = createAction(
  UserSettingsActionTypes.LoadUserSettingsSuccess,
  props<{ payload: any; defaultKeyboardShortcuts?: KeyboardShortcuts }>()
);

export const LoadUserSettingsFailure = createAction(UserSettingsActionTypes.LoadUserSettingsFailure, props<any>());

export const SaveUserSettings = createAction(
  UserSettingsActionTypes.SaveUserSettings,
  props<{ payload: any }>()
);

export const SaveUserSettingsSuccess = createAction(
  UserSettingsActionTypes.SaveUserSettingsSuccess,
  props<{ payload: any }>()
);

export const SaveUserSettingsFailure = createAction(UserSettingsActionTypes.SaveUserSettingsFailure, props<any>());
