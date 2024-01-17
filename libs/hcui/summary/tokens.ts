import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  PLATFORM_SERVICES_AZURE_URI_FACTORY,
  PLATFORM_SERVICES_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const PRICING_UPDATE_SIGNALR_BASE_CONFIG = new InjectionToken<string>('PRICING_UPDATE_SIGNALR_BASE_CONFIG', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURL = inject(PRICING_UPDATE_SIGNALR_HOST_OVERRIDE_URL);
    const envType = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    let uriFactory;
    switch (envType) {
      case 'prod':
        uriFactory = inject(PLATFORM_SERVICES_URI_FACTORY);
      default:
        uriFactory = inject(PLATFORM_SERVICES_AZURE_URI_FACTORY);
    }
    return {
      hubName: 'PricingUpdateSignalRHub',
      url: `${serviceHostOverrideURL ||  uriFactory(envType, region)}/pricingupdatesignalrhub`,
    } as any;
  },
});

export const PRICING_UPDATE_SIGNALR_HOST_OVERRIDE_URL = new InjectionToken<string>(
  'PRICING_UPDATE_SIGNALR_HOST_OVERRIDE_URL',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
