import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  PLATFORM_SERVICES_URI_FACTORY,
  PLATFORM_SERVICES_AZURE_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const MODEL3D_QUANTITY_TAKEOFF_BASE_URI = new InjectionToken<string>('MODEL3D_QUANTITY_TAKEOFF_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(MODEL3D_QUANTITY_TAKEOFF_HOST_URI_OVERRIDE);
    const envType = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const uriFactory = inject(PLATFORM_SERVICES_URI_FACTORY);
    return `${serviceHostOverrideURI || uriFactory(envType, region)}/quantitytakeoff`;
  },
});

export const MODEL3D_QUANTITY_TAKEOFF_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'MODEL3D_QUANTITY_TAKEOFF_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);

export const MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI = new InjectionToken<{ hubName: string; url: string }>(
  'MODEL3D_QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI',
  {
    providedIn: 'root',
    factory: () => {
      const serviceHostOverrideURI = inject(MODEL3D_QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE);
      const envType = inject(ENVIRONMENT_TYPE);
      const region = inject(ENVIRONMENT_REGION);
      const uriFactory = inject(PLATFORM_SERVICES_AZURE_URI_FACTORY);
      return {
        hubName: 'quantitytakeoffhub',
        url: `${serviceHostOverrideURI || uriFactory(envType, region)}/quantitytakeofforchestrator/quantitytakeoffhub`,
      };
    },
  }
);

export const MODEL3D_QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'MODEL3D_QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);