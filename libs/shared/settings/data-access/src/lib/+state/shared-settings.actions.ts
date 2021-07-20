import { Action, createAction, props } from '@ngrx/store';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

export enum UserSettingsActionTypes {
  LoadSettings = '[Settings] Load User App & Customer Settings',
  LoadSettingsSuccess = '[Settings] User App & Customer Settings Loaded',
  LoadSettingsFailure = '[Settings] User App & Customer Settings Load Error',
  
  SaveSettings = '[Settings] Save User App & Customer Settings',
  SaveSettingsSuccess = '[Settings] User App & Customer Settings Saved',
  SaveSettingsFailure = '[Settings] User App & Customer Settings Save Error',

  LoadSelectedSymbolPointIds = '[Settings] Load User Selected Symbol Points',
  LoadSelectedSymbolPointIdsSuccess = '[Settings] Load User Selected Symbol Points Success',
  LoadSelectedSymbolPointIdsFailure = '[Settings] Load User Selected Symbol Points Failure',

  LoadUpdatedSymbolPointIds = '[Settings] Load User Updated Symbol Points',
  LoadUpdatedSymbolPointIdsSuccess = '[Settings] Load User Updated Symbol Points Success',
  LoadUpdatedSymbolPointIdsFailure = '[Settings] Load User Updated Symbol Points Failure',
}


export const LoadSelectedSymbolPointIds = createAction(
  UserSettingsActionTypes.LoadSelectedSymbolPointIds
);

export class RequestSelectedSymbolPointIDs implements Action {
  readonly type = UserSettingsActionTypes.LoadSelectedSymbolPointIds
}

export const LoadSelectedSymbolPointIdsSuccess = createAction(
  UserSettingsActionTypes.LoadSelectedSymbolPointIdsSuccess,
  props<{ payload: string[] }>()
);

export const LoadSelectedSymbolPointIdsFailure = createAction(
  UserSettingsActionTypes.LoadSelectedSymbolPointIdsFailure
)

export const LoadUpdatedSymbolPointIds = createAction(
  UserSettingsActionTypes.LoadUpdatedSymbolPointIds,
  props<{ payload: string[] }>()
)

export const LoadUpdatedSymbolPointIdsSuccess = createAction(
  UserSettingsActionTypes.LoadUpdatedSymbolPointIdsSuccess,
  props<{ payload: string[] }>()
);

export const LoadUpdatedSymbolPointIdsFailure = createAction(
  UserSettingsActionTypes.LoadUpdatedSymbolPointIdsFailure
)

export const LoadSettings = createAction(
  UserSettingsActionTypes.LoadSettings
);

export class RequestLoadUserAppAndCustomerSettings implements Action {
  readonly type = UserSettingsActionTypes.LoadSettings
}

export const LoadSettingsSuccess = createAction(
  UserSettingsActionTypes.LoadSettingsSuccess,
  props<{ payload: UserAppData }>()
);

export const LoadSettingsFailure = createAction(
  UserSettingsActionTypes.LoadSettingsFailure,
  props<any>()
);

export const SaveSettings = createAction(
  UserSettingsActionTypes.SaveSettings,
  props<{ payload: UserAppData }>()
);

export const SaveSettingsSuccess = createAction(
  UserSettingsActionTypes.SaveSettingsSuccess,
  props<{ payload: UserAppData }>()
);

export const SaveSettingsFailure = createAction(
  UserSettingsActionTypes.SaveSettingsFailure,
  props<any>()
);




