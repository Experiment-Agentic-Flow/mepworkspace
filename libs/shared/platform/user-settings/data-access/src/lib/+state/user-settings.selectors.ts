import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SettingsState, USER_SETTINGS_FEATURE_KEY } from './user-settings.reducer';

const getSharedSettingsState = createFeatureSelector<SettingsState>(USER_SETTINGS_FEATURE_KEY);

const getIsUserSettingsLoaded = createSelector(getSharedSettingsState, (state) => state.isUserSettingsLoaded);

const getUserSettings = createSelector(getSharedSettingsState, (state) => state.settings);

export const userSettingsQuery = {
  getIsUserSettingsLoaded,
  getUserSettings,
};
