import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './user-settings.actions';
import { UserAppData, CanvasSettings } from '@hcworkspace/data-models/estimate-models';

export const USER_SETTINGS_FEATURE_KEY = 'userSettings';

export interface SettingsState {
  isUserSettingsLoaded: boolean;
  settings: UserAppData;
}

export interface SettingsPartialState {
  readonly [USER_SETTINGS_FEATURE_KEY]: SettingsState;
}

export const initialState: SettingsState = {
  isUserSettingsLoaded: false,
  settings: <UserAppData>{},
};

const defaultData: { canvasSettings: CanvasSettings } = {
  canvasSettings: {
    verticalLength: '',
    adderValue: 0,
    showOnCanvas: true,
    polarSettings: {
      polarCountEnabled: false,
      angleInterval: 45,
    }
  }
}

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.SaveUserSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    settings: action.payload
  })),

  on(SharedSettingsActions.LoadUserSettingsSuccess, (state: SettingsState, action) => ({
    ...state,
    settings: action.payload ?? defaultData,
    isUserSettingsLoaded: true
  })),

  on(SharedSettingsActions.LoadUserSettingsFailure, (state: SettingsState, action) => ({
    ...state,
    settings: defaultData,
    isUserSettingsLoaded: true
  }))
);

export function reducer(state: SettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
