import { SettingsServiceAction, SettingsServiceActionTypes } from './settings-service.actions';
import { UserAppDataViewModel } from '../../settings-service/models/user-app-data-model';

export const SETTINGSSERVICE_FEATURE_KEY = 'settingsService';

/**
 * Interface for the 'SettingsService' data used in
 *  - SettingsServiceState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface SettingsServiceState {  
  error?: any; // last none error (if any)
  userAppDataLoaded: boolean //has user app data loaded via settings service
  userAppSettings: UserAppDataViewModel
}

export interface SettingsServicePartialState {
  readonly [SETTINGSSERVICE_FEATURE_KEY]: SettingsServiceState;
}

export const initialSettingServiceState: SettingsServiceState = {
  userAppDataLoaded: false,
  userAppSettings: new UserAppDataViewModel()
};

export function settingsServiceReducer(
  state: SettingsServiceState = initialSettingServiceState,
  action: SettingsServiceAction
): SettingsServiceState {
  switch (action.type) {
    case SettingsServiceActionTypes.UserAppSettingsLoaded: {
      let data= new UserAppDataViewModel();
      data.loadFromDto(action.payload);
      state = {
        ...state,
        userAppSettings: data,
        userAppDataLoaded: true
      };
      break;
    }
  }
  return state;
}
