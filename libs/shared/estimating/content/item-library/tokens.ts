import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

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

export const IMPORT_ITEMS_CSV_GUIDE_LINK = new InjectionToken<string>('IMPORT_ITEMS_CSV_GUIDE_LINK', {
  providedIn: 'root',
  factory: () =>
    'https://s3.us-east-1.amazonaws.com/mepdownloads-na.trimble.com/client-downloads/CSV/Downloads/Estimation+MEP+item+csv+import+guide.pdf',
});
