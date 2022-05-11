import {
  applicationSettingsReducer,
  initialStateAppSettings,
  ApplicationSettingsState
} from './application-settings.reducer';
import {
  UserAppSettingsLoaded
} from './application-settings.actions';
import { UserData } from '../models/company-settings.model';

describe('ApplicationSettings Reducer', () => {
  describe('valid ApplicationSettings actions', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = applicationSettingsReducer(initialStateAppSettings, action);

      expect(result).toBe(initialStateAppSettings);
    });

    it('should return the userAppSettings and set userAppDataLoaded to true on UserAppSettingsLoaded', () => {
      const settings: UserData = <any>{
        id: '21',
        value: 'mock user data'
      };

      const action = new UserAppSettingsLoaded(settings);
      const initialState = <any>{
        userAppSettings: <any>{ value: null },
        userAppDataLoaded: false
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(initialState, action);

      expect(result.userAppSettings).not.toBeNull();
      expect(result.userAppDataLoaded).toEqual(true);
    });
  });
});
