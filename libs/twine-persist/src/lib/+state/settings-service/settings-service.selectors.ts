import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SETTINGSSERVICE_FEATURE_KEY, SettingsServiceState } from './settings-service.reducer';

// Lookup the 'SettingsService' feature state managed by NgRx
const getSettingsServiceState = createFeatureSelector<SettingsServiceState>(SETTINGSSERVICE_FEATURE_KEY);

const getError = createSelector(
  getSettingsServiceState,
  (state: SettingsServiceState) => state.error
);

const getUserAppDataLoaded = createSelector(
  getSettingsServiceState,
  (state: SettingsServiceState) => state.userAppDataLoaded
);

const getUserAppData = createSelector(
  getSettingsServiceState,
  (state: SettingsServiceState) => state.userAppSettings
);

export const settingsServiceQuery = {
  getError,
  getUserAppDataLoaded,
  getUserAppData
};
