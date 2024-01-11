import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const LIST_MANAGEMENT_BASE_URI = new InjectionToken<string>('LIST_MANAGEMENT_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(LIST_MANAGEMENT_HOST_OVERRIDE_URI);

    return `${serviceHostOverrideURI || platformServicesURI}/contentlistmanager`;
  },
});

export const LIST_MANAGEMENT_HOST_OVERRIDE_URI = new InjectionToken<string>('LIST_MANAGEMENT_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
