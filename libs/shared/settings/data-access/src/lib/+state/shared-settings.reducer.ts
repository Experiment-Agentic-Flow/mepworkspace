import { createReducer, on, Action } from '@ngrx/store';
import * as SharedSettingsActions from './shared-settings.actions';

export const SHARED_SETTINGS_FEATURE_KEY = 'userSettings';

export interface UserSettingsState {
  symbolPoints: any;
  symbolPointsLoaded: boolean;
  symbolPointsError: boolean;
  scales: any;
  scaledLoading: boolean;
  scalesError: boolean;
}

export interface SharedSettingsPartialState {
  readonly [SHARED_SETTINGS_FEATURE_KEY]: UserSettingsState;
}


export const initialState: UserSettingsState = {
  symbolPoints: null,
  symbolPointsLoaded: null,
  symbolPointsError: null,
  scales: null,
  scaledLoading: null,
  scalesError: null,
};

const sharedSettingsReducer = createReducer(
  initialState,
  on(SharedSettingsActions.loadAllScales, (state) => ({
    ...state,
    scaledLoading: true
  })),

  on(SharedSettingsActions.loadAllScalesSuccess, (state) => ({
    ...state,
    scaledLoading: false
  })),

  on(SharedSettingsActions.loadAllScalesFailed, (state) => ({
    ...state,
    scaledLoading: false,
    scalesError: true
  })),
);

export function reducer(state: UserSettingsState | undefined, action: Action) {
  return sharedSettingsReducer(state, action);
}
