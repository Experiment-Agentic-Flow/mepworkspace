import { InjectionToken, inject } from '@angular/core';
import { ENVIRONMENT_TYPE, TRIMBLE_BUILDING_DATA_URI_FACTORY } from '@hcworkspace/shared/platform/tokens';

export const BUILDING_DATA_BASE_URI = new InjectionToken<string>('BUILDING_DATA_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(BUILDING_DATA_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_BUILDING_DATA_URI_FACTORY);
    let buildingDataApiURI = uriFactory(inject(ENVIRONMENT_TYPE));

    return `${serviceHostOverrideURI || buildingDataApiURI}`;
  },
});

export const BUILDING_DATA_HOST_OVERRIDE_URI = new InjectionToken<string>('BUILDING_DATA_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
