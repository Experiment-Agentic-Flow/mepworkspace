import { InjectionToken, inject } from '@angular/core';
import { ENVIRONMENT_TYPE, TRIMBLE_CLOUD_API_URI_FACTORY } from '@hcworkspace/shared/platform/tokens';

export const CONTENT_BASE_URI = new InjectionToken<string>('CONTENT_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(CONTENT_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let buildingDataApiURI = uriFactory(inject(ENVIRONMENT_TYPE));

    return `${serviceHostOverrideURI || buildingDataApiURI}/construction-content/industry-data-link/v1`;
  },
});

export const CONTENT_HOST_OVERRIDE_URI = new InjectionToken<string>('CONTENT_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
