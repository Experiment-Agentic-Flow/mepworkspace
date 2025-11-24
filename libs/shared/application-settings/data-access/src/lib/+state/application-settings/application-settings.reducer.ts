import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as ApplicationSettingsActions from './application-settings.actions';
export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';

/**
 * Configure which keys to sync with localStorage.
 * Excludes companyDetails (including fileContent) to avoid storage bloat.
 * see: https://github.com/btroncone/ngrx-store-localstorage?tab=readme-ov-file#target-depth-configuration
 */
export const APPLICATION_SETTINGS_LOCAL_STORAGE_SYNC_KEYS: {
  [APPLICATION_SETTINGS_FEATURE_KEY]: (keyof ApplicationSettingsState)[];
} = {
  [APPLICATION_SETTINGS_FEATURE_KEY]: ['applicationSettings', 'isApplicationSettingsPending', 'error'],
};

export interface ApplicationSettingsState {
  isApplicationSettingsPending: boolean;
  applicationSettings: ApplicationSettings;
  companyDetails?: CompanyDetails;
  isCompanyDetailsLoaded: boolean;
  error?: any; // last known error (if any)
}

export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: ApplicationSettingsState;
}

export const initialState: ApplicationSettingsState = {
  applicationSettings: <ApplicationSettings>{ region: null },
  isApplicationSettingsPending: false,
  error: null,
  companyDetails: <CompanyDetails>{},
  isCompanyDetailsLoaded: false,
};

const applicationSettingsReducer = createReducer(
  initialState,
  on(ApplicationSettingsActions.loadApplicationSettings, (state) => {
    // Restore initial values for keys not in persisted state
    const restoredState = { ...state };
    Object.keys(initialState).forEach((key) => {
      if (!(key in restoredState)) {
        restoredState[key] = initialState[key];
      }
    });

    return {
      ...restoredState,
      loaded: false,
      error: null,
      isApplicationSettingsPending: true,
    };
  }),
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
    applicationSettings: action.applicationSettings,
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
    isCompanyDetailsLoaded: false,
    error: null,
  })),

  on(ApplicationSettingsActions.loadCompanyDetailsSuccess, (state, { companyDetails }) => ({
    ...state,
    companyDetails,
    isCompanyDetailsLoaded: true,
    error: null,
  })),

  on(ApplicationSettingsActions.saveCompanyDetailsSuccess, (state, { companyDetails }) => ({
    ...state,
    companyDetails,
    error: null,
  })),

  on(ApplicationSettingsActions.loadCompanyDetailsFailure, (state, { error }) => ({
    ...state,
    isCompanyDetailsLoaded: false,
    error: { type: 'companyDetails', details: error },
  })),

  on(ApplicationSettingsActions.saveCompanyDetailsFailure, (state, { error }) => ({
    ...state,
    error: { type: 'companyDetails', details: error },
  }))
);

export function reducer(state: ApplicationSettingsState | undefined, action: Action) {
  return applicationSettingsReducer(state, action);
}
