import { CompanySettings, UserData } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsAction, AppSettingsActionTypes } from './application-settings.actions';

export interface ApplicationSettingsState {
  isCompanySettingsPending: boolean;
  companySettings: CompanySettings;
  userAppDataLoaded: boolean;
  userAppSettings: UserData;
}

export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';

export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: ApplicationSettingsState;
}

export const initialStateAppSettings: ApplicationSettingsState = {
  companySettings: <CompanySettings>{ region: null },
  isCompanySettingsPending: false,
  userAppDataLoaded: false,
  userAppSettings: <UserData>{ value: null }
};

export function applicationSettingsReducer(
  state: ApplicationSettingsState = initialStateAppSettings,
  action: ApplicationSettingsAction
): ApplicationSettingsState {
  switch (action.type) {
    case AppSettingsActionTypes.CompanySettingsSaved:
    case AppSettingsActionTypes.CompanySettingsLoaded:
    case AppSettingsActionTypes.SaveCompanyWbsForestSuccess: {
      state = {
        ...state,
        companySettings: action.payload,
        isCompanySettingsPending: false
      };
      break;
    }

    case AppSettingsActionTypes.LoadCompanySettings:
    case AppSettingsActionTypes.BuildCompanySettings:
    case AppSettingsActionTypes.SaveCompanySettings:
    case AppSettingsActionTypes.SaveCompanyWbsForest: {
      state = {
        ...state,
        isCompanySettingsPending: true
      };
      break;
    }

    case AppSettingsActionTypes.ClearCompanySettings: {
      state = {
        ...state,
        companySettings: <CompanySettings>{ region: null },
        isCompanySettingsPending: false
      };
      break;
    }

    case AppSettingsActionTypes.SelectRegionForCompanySettings:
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

    case AppSettingsActionTypes.UpdateCompanySettingsLoading: {
      state = {
        ...state,
        isCompanySettingsPending: action.payload
      }
    }
    break;
  }
  return state;
}
