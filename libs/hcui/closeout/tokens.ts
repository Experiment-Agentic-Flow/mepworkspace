import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const CLOSEOUT_CONFIG_BASE_URI = new InjectionToken<string>('CLOSEOUT_CONFIG_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(CLOSEOUT_CONFIG_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI + '/closeouts'}`;
  },
});

export const CLOSEOUT_CONFIG_HOST_URI_OVERRIDE = new InjectionToken<string>('CLOSEOUT_CONFIG_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const CLOSEOUT_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>(
  'CLOSEOUT_HUB_HOST_URI_BASE',
  {
    providedIn: 'root',
    factory: () => {
      const platformServicesURI = inject(PLATFORM_SERVICES_URI);
      const serviceHostOverrideURI = inject(CLOSEOUT_HUB_HOST_URI_OVERRIDE);

      return {
        hubName: 'QuotesHub',
        url: `${serviceHostOverrideURI || platformServicesURI + '/closeouts'}` + '/quotehub',
      };
    },
  }
);

export const CLOSEOUT_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>('CLOSEOUT_HUB_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE = new InjectionToken<{
  hubName: string;
  url: string;
}>('CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_OVERRIDE);

    return {
      hubName: 'BidBreakdownCalculationHub',
      url: `${serviceHostOverrideURI || platformServicesURI + '/closeout-bid-breakdowns-worker'}/bidBreakdownCalculationHub`,
    };
  },
});

export const CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
