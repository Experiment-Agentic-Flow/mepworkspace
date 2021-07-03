import { createAction, props } from '@ngrx/store';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

export enum UserSettingsActionTypes {
    LoadUserAppSettings = '[User Settings] Load User App Settings',
    UserAppSettingsLoaded = '[User Settings] User App Settings Loaded',
    UserAppSettingsLoadError = '[User Settings] User App Settings Load Error',
    
    SaveUserAppSettings = '[User Settings] Save User App Settings',
    UserAppSettingsSaved = '[User Settings] User App Settings Saved',
    UserAppSettingsSaveError = '[User Settings] User App Settings Save Error',
}

export const LoadUserAppSettings = createAction(
    UserSettingsActionTypes.LoadUserAppSettings
  );
  
  export const UserAppSettingsLoaded = createAction(
    UserSettingsActionTypes.UserAppSettingsLoaded,
    props<{ payload: UserAppData }>()
  );
  
  export const UserAppSettingsLoadError = createAction(
    UserSettingsActionTypes.UserAppSettingsLoadError,
    props<any>()
  );
  
  export const SaveUserAppSettings = createAction(
    UserSettingsActionTypes.SaveUserAppSettings,
    props<{ payload: UserAppData}>()
  );
  
  export const UserAppSettingsSaved = createAction(
    UserSettingsActionTypes.UserAppSettingsSaved,
    props<{payload: UserAppData}>()
  );
  
  export const UserAppSettingsSaveError = createAction(
    UserSettingsActionTypes.UserAppSettingsSaveError,
    props<any>()
  );





