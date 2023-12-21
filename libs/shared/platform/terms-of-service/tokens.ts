import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '../tokens';

export const TERMS_OF_SERVICE_BASE_URI = new InjectionToken<string>('TERMS_OF_SERVICE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServiceURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(TERMS_OF_SERVICE_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServiceURI}/termsofservices`;
  },
});

export const TERMS_OF_SERVICE_HOST_URI_OVERRIDE = new InjectionToken<string>('TERMS_OF_SERVICE_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const ENVIRONMENT_TERMS_COMMON_TAG = new InjectionToken<string>('ENVIRONMENT_TERMS_COMMON_TAG');