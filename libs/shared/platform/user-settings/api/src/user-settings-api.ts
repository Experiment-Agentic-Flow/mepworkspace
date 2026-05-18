import { Signal, WritableSignal } from '@angular/core';

export abstract class UserSettingsApi {
  abstract readonly userSettings: Signal<Record<string, any>>;

  /** Resolved after user settings have loaded for the first time. */
  abstract readonly loadedPromise: Promise<void>;

  abstract updateUserSettings(
    propertyKey: string,
    propertyValue: any,
    toastTranslationKeys?: { success?: string; error?: string }
  ): void;

  /**
   * Returns a signal that has a 2-way binding with a user setting:
   * - When user settings change, the signal will update automatically.
   * - When the signal value changes, the user settings will be updated automatically.
   *
   * @note This can only be called in an Angular injection context.
   *
   * @param key The key of the user setting.
   * @param defaultValue The default value to use if the setting does not exist.
   */
  abstract linkedSetting<T>(key: string, defaultValue: T): WritableSignal<T>;
}
