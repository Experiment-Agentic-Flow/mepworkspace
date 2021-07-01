import { createAction, props } from '@ngrx/store';
import { UserSettings } from '@hcworkspace/data-models/estimate-models';

export const loadAllScales = createAction('[User Settings] Load All Scales');
export const loadAllScalesSuccess = createAction('[User Settings] Load All Scales Success',
    props<any>()
);
export const loadAllScalesFailed = createAction('[User Settings] Load All Scales Failed');


export enum UserSettingsActionTypes {
    LoadUserSettings = '[User Settings] Load User Settings',
    UserSettingsLoaded = '[User Settings] User Settings Loaded',
    UserSettingsLoadError = '[User Settings] User Settings Load Error',
    
    SaveUserSettings = '[User Settings] Save User Settings',
    UserSettingsSaved = '[User Settings] User Settings Saved',
    UserSettingsSaveError = '[User Settings] User Settings Save Error',
}

export const LoadUserSettings = createAction(
    UserSettingsActionTypes.LoadUserSettings
  );
  
  export const UserSettingsLoaded = createAction(
    UserSettingsActionTypes.UserSettingsLoaded,
    props<{ payload: UserSettings }>()
  );
  
  export const UserSettingsLoadError = createAction(
    UserSettingsActionTypes.UserSettingsLoadError,
    props<any>()
  );
  
  export const SaveUserSettings = createAction(
    UserSettingsActionTypes.SaveUserSettings,
    props<{ payload: UserSettings}>()
  );
  
  export const UserSettingsSaved = createAction(
    UserSettingsActionTypes.UserSettingsSaved,
    props<{payload: UserSettings}>()
  );
  
  export const UserSettingsSaveError = createAction(
    UserSettingsActionTypes.UserSettingsSaveError,
    props<any>()
  );





