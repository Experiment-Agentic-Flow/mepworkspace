import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const ANNOTATION_STYLES_BASE_URI = new InjectionToken<string>('ANNOTATION_STYLES_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ANNOTATION_STYLES_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/annotationsstyles`;
  },
});

export const ANNOTATION_STYLES_HOST_URI_OVERRIDE = new InjectionToken<string>('ANNOTATION_STYLES_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
