import { Action, createAction, props } from '@ngrx/store';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

export enum UserSettingsActionTypes {
    LoadUserAppSettings = '[User Settings] Load User App Settings',
    UserAppSettingsLoaded = '[User Settings] User App Settings Loaded',
    UserAppSettingsLoadError = '[User Settings] User App Settings Load Error',
    
    SaveUserAppSettings = '[User Settings] Save User App Settings',
    UserAppSettingsSaved = '[User Settings] User App Settings Saved',
    UserAppSettingsSaveError = '[User Settings] User App Settings Save Error',

    LoadSelectedSymbolPointIds = '[User Settings] Load User Selected Symbol Points',
    LoadSelectedSymbolPointIdsSuccess = '[User Settings] Load User Selected Symbol Points Success',
    LoadSelectedSymbolPointIdsFailure = '[User Settings] Load User Selected Symbol Points Failure',
  
    LoadUpdatedSymbolPointIds = '[User Settings] Load User Updated Symbol Points',
    LoadUpdatedSymbolPointIdsSuccess = '[User Settings] Load User Updated Symbol Points Success',
    LoadUpdatedSymbolPointIdsFailure = '[User Settings] Load User Updated Symbol Points Failure',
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

  export const LoadSelectedSymbolPointIds = createAction(
    UserSettingsActionTypes.LoadSelectedSymbolPointIds
  );

  export class RequestSelectedSymbolPointIDs implements Action {
    readonly type = UserSettingsActionTypes.LoadSelectedSymbolPointIds
  }
  
  export const LoadSelectedSymbolPointIdsSuccess = createAction(
    UserSettingsActionTypes.LoadSelectedSymbolPointIdsSuccess,
    props<{payload: string[]}>()
  );
  
  export const LoadSelectedSymbolPointIdsFailure = createAction(
    UserSettingsActionTypes.LoadSelectedSymbolPointIdsFailure
  )
  
  export const LoadUpdatedSymbolPointIds = createAction(
    UserSettingsActionTypes.LoadUpdatedSymbolPointIds,
    props<{payload: string[]}>()
  )
  
  export const LoadUpdatedSymbolPointIdsSuccess = createAction(
    UserSettingsActionTypes.LoadUpdatedSymbolPointIdsSuccess,
    props<{payload: string[]}>()
  );
  
  export const LoadUpdatedSymbolPointIdsFailure = createAction(
    UserSettingsActionTypes.LoadUpdatedSymbolPointIdsFailure
  )





