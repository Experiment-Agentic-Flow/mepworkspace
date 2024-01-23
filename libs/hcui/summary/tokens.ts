import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const PRICING_UPDATE_SIGNALR_BASE_CONFIG = new InjectionToken<string>('PRICING_UPDATE_SIGNALR_BASE_CONFIG', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURL = inject(PRICING_UPDATE_SIGNALR_HOST_OVERRIDE_URL);
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);

    return {
      hubName: 'PricingUpdateSignalRHub',
      url: `${serviceHostOverrideURL || platformServicesURI}/estimatelineitem/pricingupdatesignalrhub`,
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
