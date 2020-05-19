import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplicationSettingsState, APPLICATION_SETTINGS__FEATURE_KEY } from './application-settings.reducer';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

const getApplicationSettingsState = createFeatureSelector<ApplicationSettingsState>(APPLICATION_SETTINGS__FEATURE_KEY);

const getCompanySettings = createSelector(
  customerSelected,
  getCustomerState,
  (isCustomerSelected: boolean, state: ApplicationSettingsState) => isCustomerSelected ? state.companySettings : null
);

const getCompanySettingsPending = createSelector(
  getCustomerState,
  (state: ApplicationSettingsState) => state.isCompanySettingsPending
);

const getRegion = createSelector(
  getCompanySettings,
  (companySettings: CompanySettings) => companySettings ? companySettings.region : null
);

export const applicationSettingsQuery = {
  getCompanySettings,
  getCompanySettingsPending,
  getRegion,
};
