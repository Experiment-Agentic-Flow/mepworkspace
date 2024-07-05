import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';
import { InjectionToken, inject } from '@angular/core';

export const TYPICALS_REFERENCE_DATA_BASE_URI = new InjectionToken<string>('TYPICALS_REFERENCE_DATA_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(TYPICALS_REFERENCE_DATA_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/typicalsreferencedata`;
  },
});

export const TYPICALS_REFERENCE_DATA_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'TYPICALS_REFERENCE_DATA_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
