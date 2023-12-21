import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const MEASUREMENT_REPORT_BASE_URI = new InjectionToken<string>('MEASUREMENT_REPORT_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServiceURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(MEASUREMENT_REPORT_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServiceURI}/measurementreports`;
  },
});

export const MEASUREMENT_REPORT_HOST_URI_OVERRIDE = new InjectionToken<string>('MEASUREMENT_REPORT_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
