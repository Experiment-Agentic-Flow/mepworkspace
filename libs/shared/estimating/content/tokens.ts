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


export const IMPORT_ITEMS_BASE_URI = new InjectionToken<string>('IMPORT_ITEMS_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(IMPORT_ITEMS_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/elaprocessor/import`;
  },
});

export const IMPORT_ITEMS_HOST_URI_OVERRIDE = new InjectionToken<string>('IMPORT_ITEMS_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const IMPORT_ITEMS_SIGNALR_BASE_CONFIG = new InjectionToken<string>('IMPORT_ITEMS_SIGNALR_BASE_CONFIG', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURL = inject(IMPORT_ITEMS_HOST_URI_OVERRIDE);
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);

    return {
      hubName: 'ImportItemsSignalRHub',
      url: `${serviceHostOverrideURL || platformServicesURI}/elaprocessor/importsignalrhub`,
    } as any;
  },
});

export const IMPORT_ITEMS_EXPORT_TOOL_LINK = new InjectionToken<string>('IMPORT_ITEMS_EXPORT_EXPORT_TOOL_LINK', {
  providedIn: 'root',
  factory: () => {
    return 'https://s3.us-east-1.amazonaws.com/mepdownloads-na.trimble.com/client-downloads/Accubid/Downloads/Accubid+Classic/TrimbleAccubidClassicDatabaseExportTool.msi';
  },
});

