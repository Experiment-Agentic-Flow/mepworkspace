import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_API_URI_FACTORY,
  PLATFORM_SERVICES_AZURE_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const PRICING_MANAGER_BASE_URI = new InjectionToken<string>('PRICING_MANAGER_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(PRICING_MANAGER_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/contentpricingmanager`;
  },
});

export const PRICING_MANAGER_HOST_OVERRIDE_URI = new InjectionToken<string>('PRICING_MANAGER_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const PRICING_MANAGER_SIGNALR_BASE_URI = new InjectionToken<string>('PRICING_MANAGER_SIGNALR_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(PRICING_MANAGER_SIGNALR_HOST_OVERRIDE_URI);
    const envType = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const uriFactory = inject(PLATFORM_SERVICES_AZURE_URI_FACTORY);

    return `${serviceHostOverrideURI || uriFactory(envType, region)}/contentpricingmanager/contentpricingsignalrhub`;
  },
});

export const PRICING_MANAGER_SIGNALR_HOST_OVERRIDE_URI = new InjectionToken<string>(
  'PRICING_MANAGER_SIGNALR_HOST_OVERRIDE_URI',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
