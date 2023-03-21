import { UserData } from '@hcworkspace/data-models/estimate-models';
import { userSettingsQuery } from './user-settings.selectors';

describe('UserSettings Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  const settings: UserData = <any>{
    region: 'UK',
    tenant: '9999',
  };

  beforeEach(() => {
    storeState = {
      userSettings: {
        isCompanySettingsPending: false,
        userSettings: settings,
        selectedCustomerId: '9999',
      },
    };

    storeStateNotLoaded = {
      userSettings: {
        isCompanySettingsPending: false,
        userSettings: null,
        selectedCustomerId: null,
      },
    };
  });

  describe('UserSettings Selectors', () => {
    it('getUserSettings should return the application settings object', () => {
      const result = userSettingsQuery.getUserSettings(storeState);
      expect(result).not.toBeNull();
    });

    //User Settings
    it('getUserSettingsPending should return the "isUserSettingsPending" status', () => {
      const result = userSettingsQuery.getUserSettingsPending(storeState);
      expect(result).toBeFalsy();
    });
  });
});
