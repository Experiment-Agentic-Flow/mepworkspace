import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_USER_SETTINGS_FEATURE_KEY,
  SettingsState,
} from './user-settings.reducer';

const getSharedSettingsState = createFeatureSelector<SettingsState>(SHARED_USER_SETTINGS_FEATURE_KEY);

const getUserSettingsLoaded = createSelector(
  getSharedSettingsState, (state) => state.isUserSettingsLoaded
);

const getUserSettings = createSelector(
  getSharedSettingsState, (state) => state.settings
);

export const getCanvasSettings = createSelector(getUserSettings, state => state?.canvasSettings);
export const getPolarSettings = createSelector(getCanvasSettings, state => state?.polarSettings);

export const userSettingsQuery = {
  getUserSettingsLoaded,
  getUserSettings,
  getCanvasSettings,
  getPolarSettings,
}
