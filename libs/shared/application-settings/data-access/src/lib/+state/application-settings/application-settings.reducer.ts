import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as ApplicationSettingsActions from './application-settings.actions';
export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';

export interface ApplicationSettingsState {
  isApplicationSettingsPending: boolean;
  applicationSettings: ApplicationSettings;
  companyDetails?: CompanyDetails;
  error?: any; // last known error (if any)
}

export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: ApplicationSettingsState;
}

export const initialState: ApplicationSettingsState = {
  applicationSettings: <ApplicationSettings>{ region: null },
  isApplicationSettingsPending: false,
  error: null,
  companyDetails: <CompanyDetails>{}
};

const applicationSettingsReducer = createReducer(
  initialState,
  on(ApplicationSettingsActions.loadApplicationSettings, (state) => ({
    ...state,
    loaded: false,
    error: null,
    isApplicationSettingsPending: true,
  })),
  on(ApplicationSettingsActions.loadApplicationSettingsSuccess, (state, { applicationSettings }) => {
    const updatedApplicationSettings = { ...applicationSettings };

    return {
      ...state,
      applicationSettings: updatedApplicationSettings,
      isApplicationSettingsPending: false,
    };
  }),
  on(ApplicationSettingsActions.buildApplicationSettings, (state) => ({
    ...state,
    error: null,
    isApplicationSettingsPending: true,
  })),
  on(ApplicationSettingsActions.saveApplicationSettings, (state) => ({
    ...state,
    error: null,
    isApplicationSettingsPending: true,
  })),
  on(ApplicationSettingsActions.selectRegionForApplicationSettings, (state, action) => ({
    ...state,
    error: null,
    isApplicationSettingsPending: false,
    applicationSettings: action.applicationSettings
  })),
  on(ApplicationSettingsActions.loadApplicationSettingsFailure, (state, { error }) => ({
    ...state,
    error,
    isApplicationSettingsPending: false,
  })),
  on(ApplicationSettingsActions.applicationSettingsFailure, (state, { error }) => ({
    ...state,
    error,
    isApplicationSettingsPending: false,
  })),
  on(ApplicationSettingsActions.clearApplicationSettings, (state) => ({
    ...state,
    applicationSettings: <ApplicationSettings>{ region: null },
    isApplicationSettingsPending: false,
    error: null,
  })),
  on(ApplicationSettingsActions.saveApplicationSettingsSuccess, (state, action) => {

    return {
      ...state,
      applicationSettings: action.applicationSettings,
      isApplicationSettingsPending: false,
    };
  }),
  on(ApplicationSettingsActions.updateApplicationSettingsLoading, (state, { isApplicationSettingsPending }) => ({
    ...state,
    isApplicationSettingsPending: isApplicationSettingsPending,
  })),

  on(ApplicationSettingsActions.loadCompanyDetails, (state) => ({
    ...state,
    error: null,
    isApplicationSettingsPending: true,
  })),

  on(ApplicationSettingsActions.loadCompanyDetailsSuccess, (state, { companyDetails }) => ({
    ...state,
    companyDetails,
    isApplicationSettingsPending: false,
  })),
  on(ApplicationSettingsActions.loadCompanyDetailsFailure, (state, { error }) => ({
    ...state,
    error,
    isApplicationSettingsPending: false,
  })),
  on(ApplicationSettingsActions.saveCompanyDetails, (state) => ({
    ...state,
    error: null,
    isApplicationSettingsPending: true,
  })),
  on(ApplicationSettingsActions.saveCompanyDetailsSuccess, (state, { companyDetails }) => ({
    ...state,
    companyDetails,
    isApplicationSettingsPending: false,
  })),
  on(ApplicationSettingsActions.saveCompanyDetailsFailure, (state, { error }) => ({
    ...state,
    error,
    isApplicationSettingsPending: false,
  }))

);

export function reducer(state: ApplicationSettingsState | undefined, action: Action) {
  return applicationSettingsReducer(state, action);
}
