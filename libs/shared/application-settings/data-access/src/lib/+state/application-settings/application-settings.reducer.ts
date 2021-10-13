import { createReducer, on, Action } from '@ngrx/store';
import { EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';

export interface ApplicationSettingsState {
  isApplicationSettingsPending: boolean;
  applicationSettings: ApplicationSettings;
  error?: any; // last none error (if any)
}

export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: ApplicationSettingsState;
}

export const applicationSettingsAdapter: EntityAdapter<ApplicationSettings> = createEntityAdapter<
  ApplicationSettings
>();

export const initialState: ApplicationSettingsState = applicationSettingsAdapter.getInitialState({
  // set initial required properties
  applicationSettings: <ApplicationSettings>{ region: null },
  isApplicationSettingsPending: false,
  error: null,
});

const applicationSettingsReducer = createReducer(
  initialState,
  on(ApplicationSettingsActions.loadApplicationSettings, (state) => ({
    ...state,
    loaded: false,
    error: null,
    isApplicationSettingsPending: true,
  })),
  on(ApplicationSettingsActions.loadApplicationSettingsSuccess, (state, { applicationSettings }) => ({
    ...state,
    applicationSettings: applicationSettings,
    isApplicationSettingsPending: false,
  })),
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

  on(ApplicationSettingsActions.saveApplicationSettingsSuccess, (state, { applicationSettings }) => ({
    ...state,
    applicationSettings: applicationSettings,
    isApplicationSettingsPending: false
  })),

  on(ApplicationSettingsActions.updateApplicationSettingsLoading, (state, { payload }) => ({
    ...state,
    isApplicationSettingsPending: payload,
  }))
);

export function reducer(state: ApplicationSettingsState | undefined, action: Action) {
  return applicationSettingsReducer(state, action);
}
