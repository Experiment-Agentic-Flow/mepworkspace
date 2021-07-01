import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './shared-settings.actions';
import { UserSettings } from '@hcworkspace/data-models/estimate-models';

export const SHARED_SETTINGS_FEATURE_KEY = 'settings';

export interface UserSettingsState {
  symbolPoints: any;
  symbolPointsLoaded: boolean;
  symbolPointsError: boolean;
  scales: any[];
  scalesLoading: boolean;
  scalesError: boolean;
  userSettingsLoaded: boolean;
  userSettings: UserSettings;
}

export interface SharedSettingsPartialState {
  readonly [SHARED_SETTINGS_FEATURE_KEY]: UserSettingsState;
}


export const initialState: UserSettingsState = {
  symbolPoints: null,
  symbolPointsLoaded: null,
  symbolPointsError: null,
  scales: null,
  scalesLoading: null,
  scalesError: null,
  userSettingsLoaded: false,
  userSettings: <UserSettings>{ value: null }
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.loadAllScales, (state: UserSettingsState) => ({
    ...state,
    scalesLoading: true
  })),

  on(SharedSettingsActions.loadAllScalesSuccess, (state: UserSettingsState, action) => ({
    ...state,
    scales: action.scales,
    scalesLoading: false
  })),

  on(SharedSettingsActions.loadAllScalesFailed, (state: UserSettingsState) => ({
    ...state,
    scalesLoading: false,
    scalesError: true
  })),

  on(SharedSettingsActions.UserSettingsSaved, (state: UserSettingsState, action) => ({
    ...state,
    userSettings: action.payload,
    userSettingsLoaded: true
  })),

  on(SharedSettingsActions.UserSettingsLoaded, (state: UserSettingsState, action) => ({
    ...state,
    userSettings: action.payload,
    userSettingsLoaded: true
  })),
);

export function reducer(state: UserSettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
