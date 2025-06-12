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
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ASSEMBLY_HOST_URI_OVERRIDE);
    
   return `${serviceHostOverrideURI || platformServicesURI}/assemblyservices`;
  },
});

export const ASSEMBLY_HOST_URI_OVERRIDE = new InjectionToken<string>('ASSEMBLY_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const ASSEMBLIES_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>('ASSEMBLIES_SAGA_HUB_HOST_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ASSEMBLIES_SAGA_HUB_HOST_URI_OVERRIDE);

    return {
      hubName: 'assemblyHub',
      url: `${serviceHostOverrideURI || platformServicesURI}/assemblyservices/assemblyHub`,
    };
  },
});

export const ASSEMBLIES_SAGA_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>('ASSEMBLIES_SAGA_HUB_HOST_URI_OVERRIDE', {
    providedIn: 'root',
    factory: () => '',
  }
);
