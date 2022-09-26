import { CanvasRenderSettings } from '@hcworkspace/shared-estimating-canvas-user-settings-model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { defaultPerformanceData, SettingsState, USER_SETTINGS_FEATURE_KEY } from './user-settings.reducer';

const getSharedSettingsState = createFeatureSelector<SettingsState>(USER_SETTINGS_FEATURE_KEY);

const getIsUserSettingsLoaded = createSelector(getSharedSettingsState, (state) => state.isUserSettingsLoaded);

const getUserSettings = createSelector(getSharedSettingsState, (state) => state.settings);

// export const getCanvasSettings = createSelector(getUserSettings, (state) => state?.canvasSettings);

// export const getPolarSettings = createSelector(getCanvasSettings, (state) => state?.polarSettings);

// export const getPerformanceSettings = createSelector(
//   getUserSettings,
//   (state) => state?.performanceSettings ?? defaultPerformanceData
// );

// export const getRenderSettings = createSelector(getPerformanceSettings, (performanceSettings) => {
//   return performanceSettings as CanvasRenderSettings;
// });

// export const getKeyboardShortcuts = createSelector(getUserSettings, (state) => state.keyboardShortcuts);

export const userSettingsQuery = {
  getIsUserSettingsLoaded,
  getUserSettings,
  // getCanvasSettings,
  // getPolarSettings,
  // getPerformanceSettings,
  // getRenderSettings,
  // getKeyboardShortcuts,
};
