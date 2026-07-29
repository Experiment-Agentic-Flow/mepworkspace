import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_REGION,
  ENVIRONMENT_TYPE,
  PLATFORM_SERVICES_AZURE_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const DRAWING_COMPARE_BASE_URI = new InjectionToken<string>('DRAWING_COMPARE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const envType = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const serviceHostOverrideURI = inject(DRAWING_COMPARE_HOST_URI_OVERRIDE);
    const uriFactory = inject(PLATFORM_SERVICES_AZURE_URI_FACTORY);
    return `${serviceHostOverrideURI || uriFactory(envType, region)}/drawingcompareservice/drawingcompare`;
  },
});

export const DRAWING_COMPARE_HOST_URI_OVERRIDE = new InjectionToken<string>('DRAWING_COMPARE_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
