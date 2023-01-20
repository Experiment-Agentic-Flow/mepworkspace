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

const getIndustry = createSelector(getApplicationSettings, (applicationSettings: ApplicationSettings) =>
  applicationSettings ? applicationSettings.industry : null
);

const getSelectedIndustries = createSelector(getApplicationSettings, (applicationSettings: ApplicationSettings) =>
  applicationSettings ? applicationSettings.selectedIndustries : null
);

export const applicationSettingsQuery = {
  getApplicationSettings,
  getRegionSettings,
  getApplicationSettingsPending,
  getRegion,
  getIsValidRegion,
  getIndustry,
  getSelectedIndustries,
};
