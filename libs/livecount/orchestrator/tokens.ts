import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>('QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE);

    return {
      hubName: 'QuantityTakeoffHub',
      url: `${serviceHostOverrideURI || platformServicesURI}/takeofforchestrators/takeoffhub`,
    };
  },
});

export const QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>('QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});