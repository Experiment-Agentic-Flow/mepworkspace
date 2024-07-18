import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI_FACTORY, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

export const AUTHENTICATION_BASE_URI = new InjectionToken<string>('AUTHENTICATION_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(AUTHENTICATION_HOST_URI_OVERRIDE);
    const envType = inject(ENVIRONMENT_TYPE);
    const uriFactory = inject(PLATFORM_SERVICES_URI_FACTORY);
    return `${serviceHostOverrideURI || uriFactory(envType)}/authentications`;
  },
});

export const AUTHENTICATION_HOST_URI_OVERRIDE = new InjectionToken<string>('AUTHENTICATION_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const AUTHORIZATION_BASE_URI = new InjectionToken<string>('AUTHORIZATION_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(AUTHORIZATION_HOST_URI_OVERRIDE);
    const envType = inject(ENVIRONMENT_TYPE);
    const uriFactory = inject(PLATFORM_SERVICES_URI_FACTORY);
    return `${serviceHostOverrideURI || uriFactory(envType)}/authorizations`;
  },
});

export const AUTHORIZATION_HOST_URI_OVERRIDE = new InjectionToken<string>('AUTHORIZATION_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
