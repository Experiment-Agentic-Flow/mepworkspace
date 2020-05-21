import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplicationSettingsState, APPLICATION_SETTINGS_FEATURE_KEY } from './application-settings.reducer';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

const getAppSettingsState = createFeatureSelector<ApplicationSettingsState>(APPLICATION_SETTINGS_FEATURE_KEY);

const getIsCustomerSelected = createSelector(
  getAppSettingsState,
  (state: ApplicationSettingsState) => {
    return state.selectedCustomerId != null ? true : false;
  }
);

const getCompanySettings = createSelector(
  getIsCustomerSelected,
  getAppSettingsState,
  (isCustomerSelected: boolean, state: ApplicationSettingsState) => (isCustomerSelected ? state.companySettings : null)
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
  getIsCustomerSelected,
  getCompanySettings,
  getCompanySettingsPending,
  getRegion
};
