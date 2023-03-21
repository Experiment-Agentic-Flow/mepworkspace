import { UserData } from '@hcworkspace/data-models/estimate-models';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsState, userSettingsInitialState, userSettingsReducer } from './user-settings.reducer';

describe('UserSettings Reducer', () => {
  describe('valid UserSettings actions', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = userSettingsReducer(userSettingsInitialState, action);

      expect(result).toBe(userSettingsInitialState);
    });

    it('should set isUserSettingsPending to true on loadUserSettings', () => {
      const action = UserSettingsActions.loadUserSettings();
      const state = <any>{
        userSettings: <any>{ region: null },
        isUserSettingsPending: false,
      };

      const result: UserSettingsState = userSettingsReducer(state, action);

      //state values should be the same, only isUserSettingsPending should change to true
      expect(result.isUserSettingsPending).toEqual(true);
      expect(result.userSettings).not.toBeNull();
    });

    it('should set isUserSettingsPending to true on SaveCompanySettings', () => {
      const settings: UserData = <any>{
        region: 'UK',
        regionSettings: {},
        tenant: '123',
      };
      const action = UserSettingsActions.saveUserSettings({ userSettings: settings });
      const state = <any>{
        userSettings: <any>{ region: null },
        isUserSettingsPending: false,
      };

      const result: UserSettingsState = userSettingsReducer(state, action);

      //state values should be the same, only isUserSettingsPending should change to true
      expect(result.isUserSettingsPending).toEqual(true);
    });

    it('should set isUserSettingsPending to false on userSettingsFailure', () => {
      const action = UserSettingsActions.userSettingsFailure(<any>{});
      const state = <any>{
        region: 'UK',
        isUserSettingsPending: true,
      };

      const result: UserSettingsState = userSettingsReducer(state, action);

      expect(result.isUserSettingsPending).toEqual(false);
    });

    it('should set isUserSettingsPending to false on loadUserSettingsFailure', () => {
      const action = UserSettingsActions.loadUserSettingsFailure(<any>{});
      const state = <any>{
        region: 'UK',
        isUserSettingsPending: true,
      };

      const result: UserSettingsState = userSettingsReducer(state, action);

      expect(result.isUserSettingsPending).toEqual(false);
    });

    it('should reset userSettings object when a clearUserSettings action is dispatched', () => {
      const action = UserSettingsActions.clearUserSettings();
      const state = <any>{ userSettings: <any>{ tenant: '2000' }, isCompanySettingsPending: false };

      const result: UserSettingsState = userSettingsReducer(state, action);

      expect(result.isUserSettingsPending).toBeFalsy();
      expect(result.userSettings).toEqual(<any>{ region: null });
    });

    it('should set isUserSettingsPending to false on updateUserSettingsLoading', () => {
      const action = UserSettingsActions.updateUserSettingsLoading({
        isUserSettingsPending: false,
      });
      const initialState = <any>{
        userSettings: <any>{ region: null },
        isUserSettingsPending: true,
      };

      const result: UserSettingsState = userSettingsReducer(initialState, action);
      expect(result.isUserSettingsPending).toEqual(false);
    });
  });
  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = userSettingsReducer(userSettingsInitialState, action);

      expect(result).toBe(userSettingsInitialState);
    });
  });
});
