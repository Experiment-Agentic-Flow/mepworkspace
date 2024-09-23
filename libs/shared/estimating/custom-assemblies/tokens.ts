import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI, ENVIRONMENT_TYPE,
   ENVIRONMENT_REGION, TRIMBLE_CLOUD_API_URI_FACTORY } from '@hcworkspace/shared/platform/tokens';

export const LIST_MANAGER_BASE_URI = new InjectionToken<string>('LIST_MANAGER_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(LIST_MANAGER_HOST_OVERRIDE_URI);

    return `${serviceHostOverrideURI || platformServicesURI}/contentlistmanager`;
  },
});

export const LIST_MANAGER_HOST_OVERRIDE_URI = new InjectionToken<string>('LIST_MANAGER_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const ASSEMBLY_BASE_URI = new InjectionToken<string>('ASSEMBLY_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(ASSEMBLY_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/estimation-mep/assemblies/v1`;

    return serviceHostOverrideURI || `${cloudApiURI}}`;
  },
});

export const ASSEMBLY_HOST_OVERRIDE_URI = new InjectionToken<string>('ASSEMBLY_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
