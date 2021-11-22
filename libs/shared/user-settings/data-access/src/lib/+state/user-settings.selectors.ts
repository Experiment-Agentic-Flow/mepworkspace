import { PerformanceSettings } from '@hcworkspace/data-models/estimate-models';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  USER_SETTINGS_FEATURE_KEY,
  SettingsState,
  defaultPerformanceData,
} from './user-settings.reducer';

const getSharedSettingsState = createFeatureSelector<SettingsState>(USER_SETTINGS_FEATURE_KEY);

const getIsUserSettingsLoaded = createSelector(
  getSharedSettingsState, (state) => state.isUserSettingsLoaded
);

const getUserSettings = createSelector(
  getSharedSettingsState, (state) => state.settings
);

export const getCanvasSettings = createSelector(getUserSettings, state => state?.canvasSettings);
export const getPolarSettings = createSelector(getCanvasSettings, state => state?.polarSettings);
export const getPerformanceSettings = createSelector(getUserSettings, state => {
  let result = state?.performanceSettings ?? defaultPerformanceData

  if (result.performanceLevel === 'Faster') {
    result = { ...result, useCaching: true, isSkip: false, isKeepCaching: false, cacheDuration: 750 };
  } else if (result.performanceLevel === 'Fastest') {
    result = { ...result, useCaching: true, isSkip: true, isKeepCaching: true, cacheDuration: 750 };
  }

  return result;
});

export const userSettingsQuery = {
  getIsUserSettingsLoaded,
  getUserSettings,
  getCanvasSettings,
  getPolarSettings,
  getPerformanceSettings
};