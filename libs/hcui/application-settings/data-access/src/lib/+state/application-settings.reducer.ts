import { ApplicationSettingsState, initialState, reducer as sharedApplicationSettingsReducer, } from '@hcworkspace/shared/application-settings/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as ApplicationSettingsActions from './application-settings.actions';
export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';


export interface HcuiApplicationSettingsState extends ApplicationSettingsState { 
}

export interface ApplicationSettingsPartialState{
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: HcuiApplicationSettingsState;
}

export const hcuiInitialState: HcuiApplicationSettingsState = {
  ...initialState
};

const applicationSettingsReducer = createReducer(
  initialState,
  on(ApplicationSettingsActions.saveApplicationWbsForest, (state) => ({
      ...state,
      loaded: false,
      error: null,
      isApplicationSettingsPending: true,
  })),
  on(ApplicationSettingsActions.saveApplicationWbsForestSuccess, (state, { applicationSettings }) => ({
      ...state,
      applicationSettings: applicationSettings,
      isApplicationSettingsPending: false,
  })),
  on(ApplicationSettingsActions.saveApplicationWbsForestFailure, (state, { error }) => ({
    ...state,
    error,
    isApplicationSettingsPending: false,
  })),
);

export function reducer(state: ApplicationSettingsState | undefined, action: Action) {
  const baseApplicationSettingsState = sharedApplicationSettingsReducer(state,action);

  return applicationSettingsReducer(baseApplicationSettingsState, action);
}
