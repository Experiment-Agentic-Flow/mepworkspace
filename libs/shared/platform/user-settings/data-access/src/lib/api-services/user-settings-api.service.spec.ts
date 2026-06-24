import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { SharedUserSettingsFacade } from '../+state/user-settings.facade';
import { UserSettingsApiService } from './user-settings-api.service';

describe('UserSettingsApiService', () => {
  let sharedUserSettingsFacade: SharedUserSettingsFacade;

  beforeEach(() => {
    sharedUserSettingsFacade = MockService(SharedUserSettingsFacade, {
      userSettings: signal({}),
      updateUserSettings: jest.fn(),
      IsUserSettingsLoaded$: EMPTY,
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

  describe('loadedPromise', () => {
    it('should not resolve until IsUserSettingsLoaded$ emits true', async () => {
      const subject = new Subject<boolean>();
      sharedUserSettingsFacade.IsUserSettingsLoaded$ = subject.asObservable();

      const api = TestBed.inject(UserSettingsApiService);

      let resolved = false;
      api.loadedPromise.then(() => {
        resolved = true;
      });

      subject.next(false);
      await jest.runAllTimersAsync();
      expect(resolved).toBe(false);

      subject.next(true);
      await jest.runAllTimersAsync();
      expect(resolved).toBe(true);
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
