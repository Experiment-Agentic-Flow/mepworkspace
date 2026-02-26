import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { SharedUserSettingsFacade } from '../+state/user-settings.facade';
import { UserSettingsApiService } from './user-settings-api.service';
import { signal } from '@angular/core';

describe('UserSettingsApiService', () => {
  let sharedUserSettingsFacade: SharedUserSettingsFacade;

  beforeEach(() => {
    sharedUserSettingsFacade = MockService(SharedUserSettingsFacade, {
      userSettings: signal({}),
      updateUserSettings: jest.fn(),
    });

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

  describe('linkedSetting', () => {
    it('should update default value into user setting if never set, and new values', () => {
      const userSettings = signal({});
      jest.spyOn(sharedUserSettingsFacade, 'userSettings').mockImplementation(userSettings);

      const api = TestBed.inject(UserSettingsApiService);
      const key = 'theme';
      const defaultValue = 'light';

      const linkedSetting = TestBed.runInInjectionContext(() => api.linkedSetting<string>(key, defaultValue));

      expect(linkedSetting()).toBe(defaultValue);

      TestBed.tick();
      expect(sharedUserSettingsFacade.updateUserSettings).toHaveBeenCalledWith(key, defaultValue, undefined);

      const newValue = 'dark';
      linkedSetting.set(newValue);

      TestBed.tick();
      expect(sharedUserSettingsFacade.updateUserSettings).toHaveBeenCalledWith(key, newValue, undefined);
    });

    it('should not update user setting if value is in user settings', () => {
      const userSettings = signal({
        theme: 'dark',
      });
      jest.spyOn(sharedUserSettingsFacade, 'userSettings').mockImplementation(userSettings);

      const api = TestBed.inject(UserSettingsApiService);

      const linkedSetting = TestBed.runInInjectionContext(() => api.linkedSetting<string>('theme', 'light'));

      expect(linkedSetting()).toBe('dark');

      TestBed.tick();
      expect(sharedUserSettingsFacade.updateUserSettings).not.toHaveBeenCalled();
    });
  });
});
