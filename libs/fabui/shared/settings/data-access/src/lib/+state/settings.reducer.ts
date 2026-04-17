import { createReducer, on } from '@ngrx/store';
import * as SettingsActions from './settings.actions';

export const SETTINGS_FEATURE_KEY = 'fabSettings';

export interface SettingsState {
  workshops: string[];
  loading: boolean;
  error: unknown;
}

export const initialState: SettingsState = {
  workshops: [],
  loading: false,
  error: null,
};

export const settingsReducer = createReducer(
  initialState,
  on(SettingsActions.getSettings, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.getSettingsSuccess, (state, { workshops }) => ({
    ...state,
    workshops,
    loading: false,
    error: null,
  })),
  on(SettingsActions.getSettingsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
