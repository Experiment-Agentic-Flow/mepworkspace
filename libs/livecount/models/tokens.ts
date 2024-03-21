import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  PLATFORM_SERVICES_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const MODEL3D_QUANTITY_TAKEOFF_BASE_URI = new InjectionToken<string>('MODEL3D_QUANTITY_TAKEOFF_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const envType = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const uriFactory = inject(PLATFORM_SERVICES_URI_FACTORY);

    return `${uriFactory(envType, region)}/quantitytakeoff`;
  },
});
