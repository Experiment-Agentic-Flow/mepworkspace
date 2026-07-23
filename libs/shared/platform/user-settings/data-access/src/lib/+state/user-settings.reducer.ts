import { Action, createReducer, on } from '@ngrx/store';
import * as SharedSettingsActions from './user-settings.actions';

export const USER_SETTINGS_FEATURE_KEY = 'userSettings';

export interface SettingsState {
  isUserSettingsLoaded: boolean;
  settings: any;
}

export interface SettingsPartialState {
  readonly [USER_SETTINGS_FEATURE_KEY]: SettingsState;
}

export const initialState: SettingsState = {
  isUserSettingsLoaded: false,
  settings: null,
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.LoadUserSettings, (state: SettingsState) => ({
    ...state,
    isUserSettingsLoaded: false,
  })),
  on(SharedSettingsActions.SaveUserSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    settings: action.payload,
  })),

  on(SharedSettingsActions.LoadUserSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    settings: action.payload,
    isUserSettingsLoaded: true,
  })),

  on(SharedSettingsActions.LoadUserSettingsFailure, (state: SettingsState, action) => ({
    ...state,
    settings: null,
    isUserSettingsLoaded: true,
  })),

  on(SharedSettingsActions.UpdateUserSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    settings: action.payload,
  }))
);

export function reducer(state: SettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
