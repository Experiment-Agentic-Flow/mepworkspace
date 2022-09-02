import { UserData } from '../models/company-settings.model';
import { AppSettingsActionTypes, ApplicationSettingsAction } from './application-settings.actions';

export interface ApplicationSettingsState {
  isCompanySettingsPending: boolean;
  selectedCustomerId: string;
  userAppDataLoaded: boolean;
  userAppSettings: UserData;
}

export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';

export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: ApplicationSettingsState;
}

export const initialStateAppSettings: ApplicationSettingsState = {
  isCompanySettingsPending: false,
  selectedCustomerId: null,
  userAppDataLoaded: false,
  userAppSettings: <UserData>{ value: null }
};

export function applicationSettingsReducer(
  state: ApplicationSettingsState = initialStateAppSettings,
  action: ApplicationSettingsAction
): ApplicationSettingsState {
  switch (action.type) {
    case AppSettingsActionTypes.ApplicationSettingsError: {
      state = {
        ...state,
        isCompanySettingsPending: false
      };
      break;
    }

    case AppSettingsActionTypes.UserAppSettingsLoaded: {
      state = {
        ...state,
        userAppSettings: action.payload,
        userAppDataLoaded: true
      };
      break;
    }
  }
  return state;
}
