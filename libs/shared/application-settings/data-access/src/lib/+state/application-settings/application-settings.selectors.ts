import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { APPLICATION_SETTINGS_FEATURE_KEY, ApplicationSettingsState } from './application-settings.reducer';

const getAppSettingsState = createFeatureSelector<ApplicationSettingsState>(APPLICATION_SETTINGS_FEATURE_KEY);

const getApplicationSettings = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.applicationSettings
);

const getRegionSettings = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.applicationSettings.regionSettings
);

const getApplicationSettingsPending = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.isApplicationSettingsPending
);

const getRegion = createSelector(getApplicationSettings, (applicationSettings: ApplicationSettings) =>
  applicationSettings ? applicationSettings.region : null
);

const getIsValidRegion = createSelector(getRegion, (region: Region) => (region == null ? false : true));

const getCompanyDetails = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.companyDetails
);

const getIsCompanyDetailsLoaded = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => state.isCompanyDetailsLoaded
);

const getCompanyDetailsError = createSelector(getAppSettingsState, (state: ApplicationSettingsState) =>
  state.error?.type === 'companyDetails' ? state.error.details : null
);

export const applicationSettingsQuery = {
  getApplicationSettings,
  getRegionSettings,
  getApplicationSettingsPending,
  getRegion,
  getIsValidRegion,
  getCompanyDetails,
  getIsCompanyDetailsLoaded,
  getCompanyDetailsError,
};
