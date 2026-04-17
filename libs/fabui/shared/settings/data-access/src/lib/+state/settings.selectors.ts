import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SETTINGS_FEATURE_KEY, SettingsState } from './settings.reducer';

const getSettingsState = createFeatureSelector<SettingsState>(SETTINGS_FEATURE_KEY);
const getWorkshops = createSelector(getSettingsState, (state) => state?.workshops ?? []);
const getLoading = createSelector(getSettingsState, (state) => state?.loading ?? false);
const getError = createSelector(getSettingsState, (state) => state?.error ?? null);

export const settingsQuery = {
  getWorkshops,
  getLoading,
  getError,
};
