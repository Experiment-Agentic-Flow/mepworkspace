import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  PLATFORM_SERVICES_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const QUANTITY_TAKEOFF_BASE_URI = new InjectionToken<string>('QUANTITY_TAKEOFF_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const quantityTakeoffHostOverrideURI = inject(QUANTITY_TAKEOFF_HOST_OVERRIDE_URI);
    const envType = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const uriFactory = inject(PLATFORM_SERVICES_URI_FACTORY);

    return `${quantityTakeoffHostOverrideURI || uriFactory(envType, region)}/quantitytakeoff`;
  },
});

export const QUANTITY_TAKEOFF_HOST_OVERRIDE_URI = new InjectionToken<string>('QUANTITY_TAKEOFF_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
