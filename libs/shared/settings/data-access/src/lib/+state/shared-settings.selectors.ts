import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  UserSettingsState,
} from './shared-settings.reducer';

const getSharedSettingsState = createFeatureSelector<UserSettingsState>(SHARED_SETTINGS_FEATURE_KEY);

const isScalesLoading = createSelector(getSharedSettingsState, (state) => state.scalesLoading);
const allScales = createSelector(getSharedSettingsState, state => state.scales);
const allScaleCategories = createSelector(allScales, state => ['All', ...new Set(state?.map(x => x.category))]);

const getUserAppDataLoaded = createSelector(
  getSharedSettingsState, (state) => state.userSettingsLoaded
);

const getUserAppData = createSelector(
  getSharedSettingsState, (state) => state.userSettings
);

export const getCanvasSettings = createSelector(getUserAppData, state => state?.canvasSettings);
export const getPolarSettings = createSelector(getCanvasSettings, state => state?.polarSettings);

export const sharedSettingsQuery = {
  isScalesLoading,
  allScales,
  allScaleCategories,
  getUserAppDataLoaded,
  getUserAppData,
  getCanvasSettings,
  getPolarSettings
}
