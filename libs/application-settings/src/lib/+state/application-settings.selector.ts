import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplicationSettingsState, APPLICATION_SETTINGS_FEATURE_KEY } from './application-settings.reducer';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

const getAppSettingsState = createFeatureSelector<ApplicationSettingsState>(APPLICATION_SETTINGS_FEATURE_KEY);

const getCompanySettings = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.companySettings
);

const getCompanySettingsPending = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.isCompanySettingsPending
);

const getRegion = createSelector(
  getCompanySettings,
  (companySettings: CompanySettings) => (companySettings ? companySettings.region : null)
);

export const applicationSettingsQuery = {
  getCompanySettings,
  getCompanySettingsPending,
  getRegion
};
