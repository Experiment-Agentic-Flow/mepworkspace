import { createFeatureSelector, createSelector } from '@ngrx/store';
import { APPLICATION_SETTINGS_FEATURE_KEY, UserSettingsState } from './user-settings.reducer';

const getAppSettingsState = createFeatureSelector<UserSettingsState>(APPLICATION_SETTINGS_FEATURE_KEY);

const getUserSettings = createSelector(
  getAppSettingsState,
  (state: UserSettingsState) => state.userSettings
);

const getUserSettingsPending = createSelector(
  getAppSettingsState,
  (state: UserSettingsState) => state.isUserSettingsPending
);

export const userSettingsQuery = {
  getUserSettings,
  getUserSettingsPending,
};
