import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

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

export const ESTIMATE_LINE_ITEM_BASE_URI = new InjectionToken<string>('ESTIMATE_LINE_ITEM_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/estimatelineitem`;
  },
});

export const ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE = new InjectionToken<string>('ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});


