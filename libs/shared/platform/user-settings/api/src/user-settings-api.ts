import { Signal } from '@angular/core';

export abstract class UserSettingsApi {
  abstract readonly userSettings: Signal<Record<string, any>>;

  abstract updateUserSettings(
    propertyKey: string,
    propertyValue: any,
    toastTranslationKeys?: { success?: string; error?: string }
  ): void;
}
