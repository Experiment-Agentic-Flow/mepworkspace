import { UserData } from '@hcworkspace/data-models/estimate-models';
import { Action, createReducer, on } from '@ngrx/store';
import * as UserSettingsActions from './user-settings.actions';
export const APPLICATION_SETTINGS_FEATURE_KEY = 'userSettings';

export interface UserSettingsState {
  isUserSettingsPending: boolean;
  userSettings: UserData;
  error?: any; // last known error (if any)
}

export interface UserSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: UserSettingsState;
}

export const initialState: UserSettingsState = {
  userSettings: null,
  isUserSettingsPending: false,
  error: null,
};

const userSettingsReducer = createReducer(
  initialState,
  on(UserSettingsActions.loadUserSettings, (state) => ({
    ...state,
    loaded: false,
    error: null,
    isUserSettingsPending: true,
  })),
  on(UserSettingsActions.loadUserSettingsSuccess, (state, { userSettings }) => {
    const updatedUserSettings = { ...userSettings };
    return {
      ...state,
      userSettings: updatedUserSettings,
      isUserSettingsPending: false,
    };
  }),
  on(UserSettingsActions.saveUserSettings, (state) => ({
    ...state,
    error: null,
    isUserSettingsPending: true,
  })),
  on(UserSettingsActions.loadUserSettingsFailure, (state, { error }) => ({
    ...state,
    error,
    isUserSettingsPending: false,
  })),
  on(UserSettingsActions.userSettingsFailure, (state, { error }) => ({
    ...state,
    error,
    isUserSettingsPending: false,
  })),
  on(UserSettingsActions.clearUserSettings, (state) => ({
    ...state,
    userSettings: null,
    isUserSettingsPending: false,
    error: null,
  })),
  on(UserSettingsActions.saveUserSettingsSuccess, (state, { userSettings }) => {
    const updatedUserSettings = { ...userSettings };
    return {
      ...state,
      userSettings: updatedUserSettings,
      isUserSettingsPending: false,
    };
  }),
  on(UserSettingsActions.updateUserSettingsLoading, (state, { isUserSettingsPending }) => ({
    ...state,
    isUserSettingsPending: isUserSettingsPending,
  }))
);

export function reducer(state: UserSettingsState | undefined, action: Action) {
  return userSettingsReducer(state, action);
}
