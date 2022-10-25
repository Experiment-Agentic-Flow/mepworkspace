import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as ApplicationSettingsActions from './application-settings.actions';
export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';

export interface ApplicationSettingsState {
  isApplicationSettingsPending: boolean;
  applicationSettings: ApplicationSettings;
  error?: any; // last none error (if any)
}

export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: ApplicationSettingsState;
}

export const initialState: ApplicationSettingsState = {
  applicationSettings: <ApplicationSettings>{ region: null },
  isApplicationSettingsPending: false,
  error: null,
};

const applicationSettingsReducer = createReducer(
  initialState,
  on(
    ApplicationSettingsActions.loadApplicationSettings,
    (state) => ({
      ...state,
      loaded: false,
      error: null,
      isApplicationSettingsPending: true,
    })
  ),
  on(ApplicationSettingsActions.loadApplicationSettingsSuccess, (state, { applicationSettings }) => {
    const updatedApplicationSettings = {...applicationSettings};
    const selectedIndustries = getSelectedIndustries(applicationSettings);
    updatedApplicationSettings.selectedIndustries = selectedIndustries;

    return {
      ...state,
      applicationSettings: updatedApplicationSettings,
      isApplicationSettingsPending: false,
    }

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
  on(ApplicationSettingsActions.selectRegionForApplicationSettings, (state) => ({
    ...state,
    error: null,
    isApplicationSettingsPending: false,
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
  on(
    ApplicationSettingsActions.saveApplicationSettingsSuccess,
    ApplicationSettingsActions.saveDefaultMeasurementUnitsSuccess, (state, { applicationSettings }) => {
      
      const updatedApplicationSettings = {...applicationSettings};
      const selectedIndustries = getSelectedIndustries(applicationSettings);
      updatedApplicationSettings.selectedIndustries = selectedIndustries;
  
      return {
        ...state,
        applicationSettings: updatedApplicationSettings,
        isApplicationSettingsPending: false,
      }
  }),
  on(ApplicationSettingsActions.updateApplicationSettingsLoading, (state, { isApplicationSettingsPending }) => ({
    ...state,
    isApplicationSettingsPending: isApplicationSettingsPending,
  }))
);

export function reducer(state: ApplicationSettingsState | undefined, action: Action) {
  return applicationSettingsReducer(state, action);
}

function getSelectedIndustries(applicationSettings) {
  //Set the selectedIndustries to the current industry if not already set
  if (!applicationSettings.selectedIndustries || applicationSettings.selectedIndustries.length < 1) {
   return [applicationSettings.industry];
  }

  return applicationSettings.selectedIndustries;
}
