import { UserData } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';

export const loadUserSettings = createAction('[UserSettings] Load UserSettings');

export const loadUserSettingsSuccess = createAction(
  '[UserSettings] Load UserSettings Success',
  props<{ userSettings: UserData }>()
);

export const loadUserSettingsFailure = createAction(
  '[UserSettings] Load UserSettings Failure',
  props<{ error: any }>()
);

export const saveUserSettings = createAction(
  '[UserSettings] Save UserSettings',
  props<{ userSettings: UserData }>()
);

export const saveUserSettingsSuccess = createAction(
  '[UserSettings] Save UserSettings Success',
  props<{ userSettings: UserData }>()
);

export const userSettingsFailure = createAction(
  '[UserSettings] Application Settings Failure',
  props<{ error: any }>()
);

export const clearUserSettings = createAction('[UserSettings] Clear UserSettings');

export const updateUserSettingsLoading = createAction(
  '[UserSettings] Update UserSettings Loading',
  props<{ isUserSettingsPending: boolean }>()
);
