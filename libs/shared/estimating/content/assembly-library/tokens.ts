import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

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
    const serviceHostOverrideURI = inject(ASSEMBLY_HOST_URI_OVERRIDE);

    return {
      hubName: 'assemblyHubv2',
      url: `${serviceHostOverrideURI || platformServicesURI}/assemblyservices/assemblyHubv2`,
    };
  },
});

export const AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>('AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ASSEMBLY_HOST_URI_OVERRIDE);

    return {
      hubName: 'aiDesignationsHub',
      url: `${serviceHostOverrideURI || platformServicesURI}/assemblyservices/aiDesignationsHub`,
    };
  },
});


