import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { SharedUserSettingsFacade } from '../+state/user-settings.facade';
import { UserSettingsApiService } from './user-settings-api.service';

describe('UserSettingsApiService', () => {
  let sharedUserSettingsFacade: SharedUserSettingsFacade;

  beforeEach(() => {
    sharedUserSettingsFacade = MockService(SharedUserSettingsFacade);
    spyOnAllFunctions(sharedUserSettingsFacade);

    TestBed.configureTestingModule({
      providers: [{ provide: SharedUserSettingsFacade, useValue: sharedUserSettingsFacade }],
    });
  });

  describe('userSettings', () => {
    it('should be userSettings from user settings facade', () => {
      const api = TestBed.inject(UserSettingsApiService);
      expect(api.userSettings).toBe(sharedUserSettingsFacade.userSettings);
    });
  });

  describe('updateUserSettings', () => {
    it('should call updateUserSettings from user settings facade', () => {
      const api = TestBed.inject(UserSettingsApiService);
      const propertyKey = 'propertyKey';
      const propertyValue = 'propertyValue';

      api.updateUserSettings(propertyKey, propertyValue);

      expect(sharedUserSettingsFacade.updateUserSettings).toHaveBeenCalledWith(propertyKey, propertyValue, undefined);
    });

    it('should call updateUserSettings with toastTranslationKeys, when it is provided, from user settings facade', () => {
      const api = TestBed.inject(UserSettingsApiService);
      const propertyKey = 'propertyKey';
      const propertyValue = 'propertyValue';
      const toastTranslationKeys = { success: 'success', error: 'error' };

      api.updateUserSettings(propertyKey, propertyValue, toastTranslationKeys);

      expect(sharedUserSettingsFacade.updateUserSettings).toHaveBeenCalledWith(
        propertyKey,
        propertyValue,
        toastTranslationKeys
      );
    });
  });
});
