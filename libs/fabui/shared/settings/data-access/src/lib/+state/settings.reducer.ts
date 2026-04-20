import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { createReducer, on } from '@ngrx/store';
import * as SettingsActions from './settings.actions';

export const SETTINGS_FEATURE_KEY = 'fabSettings';

export interface SettingsState {
  workshops: Workshop[];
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
  on(SettingsActions.getWorkshops, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.getWorkshopsSuccess, (state, { workshops }) => ({
    ...state,
    workshops,
    loading: false,
    error: null,
  })),
  on(SettingsActions.getWorkshopsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
