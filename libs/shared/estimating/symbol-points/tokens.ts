import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const SYMBOL_POINTS_BASE_URI = new InjectionToken<string>('SYMBOL_POINTS_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServiceURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(SYMBOL_POINTS_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServiceURI}/symbolpoint`;
  },
});

export const SYMBOL_POINTS_HOST_URI_OVERRIDE = new InjectionToken<string>('SYMBOL_POINTS_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
