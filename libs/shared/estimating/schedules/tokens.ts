import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const SCHEDULES_BASE_URI = new InjectionToken<string>('SCHEDULES_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(SCHEDULES_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/assemblyservices`;
  },
});

export const SCHEDULES_HOST_URI_OVERRIDE = new InjectionToken<string>('SCHEDULES_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>(
  'AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE',
  {
    providedIn: 'root',
    factory: () => {
      const platformServicesURI = inject(PLATFORM_SERVICES_URI);
      const serviceHostOverrideURI = inject(SCHEDULES_HOST_URI_OVERRIDE);

      return {
        hubName: 'aiDesignationsHub',
        url: `${serviceHostOverrideURI || platformServicesURI}/assemblyservices/aiDesignationsHub`,
      };
    },
  }
);
