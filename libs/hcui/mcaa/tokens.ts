import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const MCAA_WEBLEM_BASE_URI = new InjectionToken<string>('MCAA_WEBLEM_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(MCAA_WEBLEM_HOST_OVERRIDE_URI);

    return `${serviceHostOverrideURI || platformServicesURI}/mcaaweblems`;
  },
});

export const MCAA_WEBLEM_HOST_OVERRIDE_URI = new InjectionToken<string>('MCAA_WEBLEM_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
