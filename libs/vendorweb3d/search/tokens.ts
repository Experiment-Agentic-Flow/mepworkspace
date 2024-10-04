import { InjectionToken, inject } from '@angular/core';
import { ENVIRONMENT_TYPE, TRIMBLE_CONTENT_URI_FACTORY } from '@hcworkspace/shared/platform/tokens';

export const CONTENT_BASE_URI = new InjectionToken<string>('CONTENT_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(CONTENT_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CONTENT_URI_FACTORY);
    let buildingDataApiURI = uriFactory(inject(ENVIRONMENT_TYPE));

    return `${serviceHostOverrideURI || buildingDataApiURI}`;
  },
});

export const CONTENT_HOST_OVERRIDE_URI = new InjectionToken<string>('CONTENT_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
