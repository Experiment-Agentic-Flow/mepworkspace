import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';
import { ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE } from '../tokens';

export const PRICING_UPDATE_SIGNALR_BASE_CONFIG = new InjectionToken<string>('PRICING_UPDATE_SIGNALR_BASE_CONFIG', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURL = inject(ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE);
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);

    return {
      hubName: 'PricingUpdateSignalRHub',
      url: `${serviceHostOverrideURL || platformServicesURI}/estimatelineitem/pricingupdatesignalrhub`,
    } as any;
  },
});

export const ESTIMATE_BOM_TRANSFER_BASE_URI = new InjectionToken<string>('ESTIMATE_BOM_TRANSFER_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ESTIMATE_BOM_TRANSFER_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/estimationbomtransfer`;
  },
});

export const ESTIMATE_BOM_TRANSFER_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'ESTIMATE_BOM_TRANSFER_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
