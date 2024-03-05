import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_API_URI_FACTORY,
  PLATFORM_SERVICES_AZURE_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const PROCUREMENT_MANAGER_BASE_URI = new InjectionToken<string>('PROCUREMENT_MANAGER_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(PROCUREMENT_MANAGER_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/contentprocurementmanager`;
  },
});

export const PROCUREMENT_MANAGER_HOST_OVERRIDE_URI = new InjectionToken<string>(
  'PROCUREMENT_MANAGER_HOST_OVERRIDE_URI',
  {
    providedIn: 'root',
    factory: () => '',
  }
);

export const PROCUREMENT_MANAGER_SIGNALR_BASE_URI = new InjectionToken<string>('PROCUREMENT_MANAGER_SIGNALR_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(PROCUREMENT_MANAGER_SIGNALR_HOST_OVERRIDE_URI);
    const envType = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const uriFactory = inject(PLATFORM_SERVICES_AZURE_URI_FACTORY);
    return `${serviceHostOverrideURI || uriFactory(envType, region)}/contentprocurementmanager`;
  },
});

export const PROCUREMENT_MANAGER_SIGNALR_HOST_OVERRIDE_URI = new InjectionToken<string>(
  'PROCUREMENT_MANAGER_SIGNALR_HOST_OVERRIDE_URI',
  {
    providedIn: 'root',
    factory: () => '',
  }
);

export const RELATIONSHIP_MANAGER_BASE_URI = new InjectionToken<string>('RELATIONSHIP_MANAGER_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(RELATIONSHIP_MANAGER_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/relationship-manager`;
  },
});

export const RELATIONSHIP_MANAGER_HOST_OVERRIDE_URI = new InjectionToken<string>(
  'RELATIONSHIP_MANAGER_HOST_OVERRIDE_URI',
  {
    providedIn: 'root',
    factory: () => '',
  }
);

export const DISTRIBUTOR_BASE_URI = new InjectionToken<string>('DISTRIBUTOR_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(DISTRIBUTOR_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/distributor`;
  },
});

export const DISTRIBUTOR_HOST_OVERRIDE_URI = new InjectionToken<string>(
  'DISTRIBUTOR_HOST_OVERRIDE_URI',
  {
    providedIn: 'root',
    factory: () => '',
  }
);

export const CONTRACTOR_INTEGRATION_BASE_URI = new InjectionToken<string>('CONTRACTOR_INTEGRATION_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(CONTRACTOR_INTEGRATION_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/contractor-integration`;
  },
});

export const CONTRACTOR_INTEGRATION_HOST_OVERRIDE_URI = new InjectionToken<string>(
  'CONTRACTOR_INTEGRATION_HOST_OVERRIDE_URI',
  {
    providedIn: 'root',
    factory: () => '',
  }
);