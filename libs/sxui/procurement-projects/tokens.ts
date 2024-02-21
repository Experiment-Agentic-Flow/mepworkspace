import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_API_URI_FACTORY
} from '@hcworkspace/shared/platform/tokens';

export const DISTRIBUTOR_INTEGRATION_BASE_URI = new InjectionToken<string>('DISTRIBUTOR_INTEGRATION_BASE_URI', {
    providedIn: 'root',
    factory: () => {
      const serviceHostOverrideURI = inject(DISTRIBUTOR_INTEGRATION_HOST_OVERRIDE_URI);
      const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
      let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;
  
      return `${serviceHostOverrideURI || cloudApiURI}/distributor-integration/v3`;
    },
  });
  
  export const DISTRIBUTOR_INTEGRATION_HOST_OVERRIDE_URI = new InjectionToken<string>('DISTRIBUTOR_INTEGRATION_HOST_OVERRIDE_URI', {
    providedIn: 'root',
    factory: () => '',
  });