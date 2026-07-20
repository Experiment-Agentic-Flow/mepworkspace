import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const REPORTS_MANAGER_SERVICE_BASE_URI = new InjectionToken<string>('REPORTS_MANAGER_SERVICE_BASE_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(REPORTS_MANAGER_SERVICE_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/reportsmanagerservice`;
  },
});

export const REPORTS_MANAGER_SERVICE_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'REPORTS_MANAGER_SERVICE_URI_BASE_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
