import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './shared-settings.actions';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

export const SHARED_SETTINGS_FEATURE_KEY = 'sharedSettings';

export interface UserAppSettingsState {
  userAppDataLoaded: boolean;
  userAppSettings: UserAppData;
}

export interface SharedSettingsPartialState {
  readonly [SHARED_SETTINGS_FEATURE_KEY]: UserAppSettingsState;
}


export const initialState: UserAppSettingsState = {
  userAppDataLoaded: false,
  userAppSettings: <UserAppData>{ }
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.UserAppSettingsSaved, (state: UserAppSettingsState, action) => ({
    ...state,
    userAppSettings: action.payload
  })),

  on(SharedSettingsActions.UserAppSettingsLoaded, (state: UserAppSettingsState, action) => ({
    ...state,
    userAppSettings: action.payload,
    userAppDataLoaded: true
  })),
);

export function reducer(state: UserAppSettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
