import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_API_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const PROCUREMENT_ORDER_BASE_URI = new InjectionToken<string>('PROCUREMENT_ORDER_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(PROCUREMENT_ORDER_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/procurementorder`;
  },
});

export const PROCUREMENT_ORDER_HOST_OVERRIDE_URI = new InjectionToken<string>('PROCUREMENT_ORDER_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
