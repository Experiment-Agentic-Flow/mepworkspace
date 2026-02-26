import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const DRAWING_COMPARE_BASE_URI = new InjectionToken<string>('DRAWING_COMPARE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServiceURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(DRAWING_COMPARE_HOST_URI_OVERRIDE);
    return `${serviceHostOverrideURI || platformServiceURI}/drawingcompareservice/drawingcompare`;
  },
});

export const DRAWING_COMPARE_HOST_URI_OVERRIDE = new InjectionToken<string>('DRAWING_COMPARE_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});