import {CompanySettings, UserData} from '@hcworkspace/data-models/estimate-models';
import {
  ApplicationSettingsAction,
  AppSettingsActionTypes,
  CompanySettingsLoadedSuccess
} from './application-settings.actions';

export interface ApplicationSettingsState {
  isCompanySettingsPending: boolean;
  companySettings: CompanySettings;
  selectedCustomerId: string;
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
  selectedCustomerId: null,
  userAppDataLoaded: false,
  userAppSettings: <UserData>{ value: null }
};

export function applicationSettingsReducer(
  state: ApplicationSettingsState = initialStateAppSettings,
  action: ApplicationSettingsAction
): ApplicationSettingsState {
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
        isCompanySettingsPending: true,
        selectedCustomerId: action.payload
      };
      break;
    }

    case AppSettingsActionTypes.AddCompanySettings:{
      state = { ...state, isCompanySettingsPending: true};
      break;
    }

    case AppSettingsActionTypes.ClearCompanySettings: {
      let settings = state.companySettings;
      let customerId = state.selectedCustomerId;
      if (state.selectedCustomerId !== action.payload) {
        //reset companySettings only when customer is changed
        settings = <CompanySettings>{ region: null };
        customerId = null;
      }
      state = {
        ...state,
        selectedCustomerId: customerId,
        companySettings: settings,
        isCompanySettingsPending: false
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
