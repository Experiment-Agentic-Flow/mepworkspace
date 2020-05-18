import { Action } from '@ngrx/store';

export interface ApplicationSettingsState {}

export const APPLICATION_SETTINGS__FEATURE_KEY = 'application-settings';
export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS__FEATURE_KEY]: ApplicationSettingsState;
}

export const initialState: ApplicationSettingsState = {};

export function reducer(state = initialState, action: Action): ApplicationSettingsState {
  switch (action.type) {
    default:
      return state;
  }
}
