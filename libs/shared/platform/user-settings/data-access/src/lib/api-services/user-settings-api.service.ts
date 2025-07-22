import { Injectable } from '@angular/core';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserSettingsFacade } from '../+state/user-settings.facade';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsApiService implements UserSettingsApi {
  constructor(private sharedUserSettingsFacade: SharedUserSettingsFacade) {}

  readonly userSettings = this.sharedUserSettingsFacade.userSettings;

  updateUserSettings(
    propertyKey: string,
    propertyValue: any,
    toastTranslationKeys?: { success?: string; error?: string }
  ) {
    console.log('UserSettingsApiService: updateUserSettings called', propertyKey, propertyValue, toastTranslationKeys);
    this.sharedUserSettingsFacade.updateUserSettings(propertyKey, propertyValue, toastTranslationKeys);
  }
}
