import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplicationSettingsState, APPLICATION_SETTINGS_FEATURE_KEY } from './application-settings.reducer';
import { CompanySettings, Region } from '@hcworkspace/data-models/estimate-models';

const getAppSettingsState = createFeatureSelector<ApplicationSettingsState>(APPLICATION_SETTINGS_FEATURE_KEY);

const getCompanySettings = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.companySettings
);

const getRegionSettings = createSelector(
    getAppSettingsState,
    (state: ApplicationSettingsState) => state.companySettings.regionSettings
);

const getCompanySettingsPending = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.isCompanySettingsPending
);

const getRegion = createSelector(
  getCompanySettings,
  (companySettings: CompanySettings) => (companySettings ? companySettings.region : null)
);

const getIsValidRegion = createSelector(
  getRegion,
  (region: Region) => region == null ? false : true
);

const getUserAppDataLoaded = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.userAppDataLoaded
);

const getUserAppData = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.userAppSettings
);

const getIndustry = createSelector(
  getCompanySettings,
  (companySettings: CompanySettings) => (companySettings ? companySettings.industry : null)
);

export const applicationSettingsQuery = {
  getCompanySettings,
  getRegionSettings,
  getCompanySettingsPending,
  getRegion,
  getIsValidRegion,
  getUserAppDataLoaded,
  getUserAppData,
  getIndustry
};
