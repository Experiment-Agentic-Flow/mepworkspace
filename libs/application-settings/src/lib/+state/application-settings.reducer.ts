import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsActionTypes, ApplicationSettingsAction } from './application-settings.actions';
import { CustomerAction, CustomerActionTypes } from 'libs/persist/src/lib/+state/license/customer.actions';

export interface ApplicationSettingsState {
  isCompanySettingsPending: boolean;
  companySettings: CompanySettings;
  selectedCustomerId: string;
}

export const APPLICATION_SETTINGS_FEATURE_KEY = 'application-settings';

export interface ApplicationSettingsPartialState {
  readonly [APPLICATION_SETTINGS_FEATURE_KEY]: ApplicationSettingsState;
}

export const initialStateAppSettings: ApplicationSettingsState = {
  companySettings: <CompanySettings>{ region: null },
  isCompanySettingsPending: false,
  selectedCustomerId: null
};

export function applicationSettingsReducer(
  state: ApplicationSettingsState = initialStateAppSettings,
  action: ApplicationSettingsAction | CustomerAction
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
      debugger;
      state = {
        ...state,
        isCompanySettingsPending: true,
        selectedCustomerId: action.payload
      };
      break;
    }

    //todo!!! is this ok?
    case CustomerActionTypes.CustomerSelected: {
      let settings = state.companySettings;
      if (action.payload.accountId !== settings.tenant) {
        //reset companySettings only when customer is changed
        settings = <CompanySettings>{ region: null };
      }
      state = {
        ...state,
        selectedCustomerId: action.payload.accountId,
        companySettings: settings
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
  }
  return state;
}
