import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

/**
 * @deprecated This URI token will be retired in the future. The API will be moved to application-settings-group.
 */
export const APPLICATION_SETTINGS_BASE_URI = new InjectionToken<string>('APPLICATION_SETTINGS_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(APPLICATION_SETTINGS_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/applicationsettings`;
  },
});

export const APPLICATION_SETTINGS_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'APPLICATION_SETTINGS_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
