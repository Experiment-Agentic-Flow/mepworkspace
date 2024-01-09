import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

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

export const CONTACTS_CONFIG_BASE_URI = new InjectionToken<string>('CONTACTS_CONFIG_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(CONTACTS_CONFIG_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/contacts/contact`;
  },
});

export const CONTACTS_CONFIG_HOST_URI_OVERRIDE = new InjectionToken<string>('CONTACTS_CONFIG_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
