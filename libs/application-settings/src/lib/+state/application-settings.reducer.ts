import { Action } from '@ngrx/store';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsActionTypes } from './application-settings.actions';

export interface ApplicationSettingsState {
  isCompanySettingsPending : boolean
  companySettings: CompanySettings;
}

export const APPLICATION_SETTINGS__FEATURE_KEY = 'application-settings';
export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS__FEATURE_KEY]: ApplicationSettingsState;
}

export const initialState: ApplicationSettingsState = {
  companySettings: <CompanySettings> { region: null },
  isCompanySettingsPending: false
};

export function applicationSettingsReducer(state = initialState, action: Action): ApplicationSettingsState {
  switch (action.type) {
    case AppSettingsActionTypes.CompanySettingsLoaded: {
      state = {
        ...state,
        companySettings: action.payload,
        isCompanySettingsPending: false
      };
      break;
    }

    case AppSettingsActionTypes.LoadCompanySettings: {
      state = {
        ...state,
        isCompanySettingsPending: true
      };
      break;
    }

    case AppSettingsActionTypes.ApplicationSettingsError: {
      state = {
        ...state,
        isCompanySettingsPending: false
      };
      break;
    }

    default:
      return state;
  }
}
