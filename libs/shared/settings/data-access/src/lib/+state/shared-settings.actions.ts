import { createAction, props } from '@ngrx/store';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

export enum UserSettingsActionTypes {
    LoadUserAppSettings = '[User Settings] Load User App Settings',
    UserAppSettingsLoaded = '[User Settings] User App Settings Loaded',
    UserAppSettingsLoadError = '[User Settings] User App Settings Load Error',
    
    SaveUserAppSettings = '[User Settings] Save User App Settings',
    UserAppSettingsSaved = '[User Settings] User App Settings Saved',
    UserAppSettingsSaveError = '[User Settings] User App Settings Save Error',

    LoadSelectedSymbolPoints = '[User Settings] Load User Selected Symbol Points',
    LoadSelectedSymbolPointsSuccess = '[User Settings] Load User Selected Symbol Points Success',
    LoadSelectedSymbolPointsFailure = '[User Settings] Load User Selected Symbol Points Failure',
  
    LoadUpdatedSymbolPoints = '[User Settings] Load User Updated Symbol Points',
    LoadUpdatedSymbolPointsSuccess = '[User Settings] Load User Updated Symbol Points Success',
    LoadUpdatedSymbolPointsFailure = '[User Settings] Load User Updated Symbol Points Failure',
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

  export const LoadSelectedSymbolPoints = createAction(
    UserSettingsActionTypes.LoadSelectedSymbolPoints
  );
  
  export const LoadSelectedSymbolPointsSuccess = createAction(
    UserSettingsActionTypes.LoadSelectedSymbolPointsSuccess,
    props<{payload: any[]}>()
  );
  
  export const LoadSelectedSymbolPointsFailure = createAction(
    UserSettingsActionTypes.LoadSelectedSymbolPointsFailure
  )
  
  export const LoadUpdatedSymbolPoints = createAction(
    UserSettingsActionTypes.LoadUpdatedSymbolPoints,
    props<{payload: any[]}>()
  )
  
  export const LoadUpdatedSymbolPointsSuccess = createAction(
    UserSettingsActionTypes.LoadUpdatedSymbolPointsSuccess,
    props<{payload: any[]}>()
  );
  
  export const LoadUpdatedSymbolPointsFailure = createAction(
    UserSettingsActionTypes.LoadUpdatedSymbolPointsFailure
  )





