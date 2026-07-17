import { InjectionToken } from '@angular/core';
import { ApplicationSettingsConfig } from './application-settings.config';

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const ApplicationSettingsConfigService = new InjectionToken<ApplicationSettingsConfig>(
  'ApplicationSettingsConfig'
);

export const WindowToken = new InjectionToken('Window');
export function windowProvider() {
  return window;
}
