import { effect, inject, Injectable, linkedSignal, WritableSignal } from '@angular/core';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserSettingsFacade } from '../+state/user-settings.facade';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsApiService implements UserSettingsApi {
  private readonly sharedUserSettingsFacade = inject(SharedUserSettingsFacade);

  readonly userSettings = this.sharedUserSettingsFacade.userSettings;

  updateUserSettings(
    propertyKey: string,
    propertyValue: any,
    toastTranslationKeys?: { success?: string; error?: string }
  ) {
    this.sharedUserSettingsFacade.updateUserSettings(propertyKey, propertyValue, toastTranslationKeys);
  }

  linkedSetting<T>(key: string, defaultValue: T): WritableSignal<T> {
    const result = linkedSignal(() => (this.userSettings()?.[key] as T) ?? defaultValue);

    effect(() => {
      const value = result();
      if (this.userSettings()?.[key] !== value) {
        this.updateUserSettings(key, value);
      }
    });

    return result;
  }
}
