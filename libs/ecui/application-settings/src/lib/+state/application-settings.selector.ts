import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplicationSettingsState, APPLICATION_SETTINGS_FEATURE_KEY } from './application-settings.reducer';

const getAppSettingsState = createFeatureSelector<ApplicationSettingsState>(APPLICATION_SETTINGS_FEATURE_KEY);

const getUserAppDataLoaded = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.userAppDataLoaded
);

const getUserAppData = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.userAppSettings
);

export const applicationSettingsQuery = {
  getUserAppDataLoaded,
  getUserAppData
};
