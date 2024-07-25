import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI_FACTORY, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

export const LICENSE_BASE_URI = new InjectionToken<string>('LICENSE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(LICENSE_HOST_URI_OVERRIDE);
    const envType = inject(ENVIRONMENT_TYPE);
    const uriFactory = inject(PLATFORM_SERVICES_URI_FACTORY);
    return `${serviceHostOverrideURI || uriFactory(envType)}/licenses`;
  },
});

export const LICENSE_HOST_URI_OVERRIDE = new InjectionToken<string>('LICENSE_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
