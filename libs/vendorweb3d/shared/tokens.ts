import { InjectionToken, inject } from '@angular/core';
import { ENVIRONMENT_TYPE, TRIMBLE_CLOUD_API_URI_FACTORY } from '@hcworkspace/shared/platform/tokens';

const isQA = window.location.hostname.includes('qa-vendorweb3d');
type EnvironmentRegionUriFactory = (env: 'dev' | 'stg' | 'prod', region?: 'NA' | 'EU') => string;

export const OVERRIDDEN_TRIMBLE_CLOUD_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'OVERRIDDEN_TRIMBLE_CLOUD_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory: () => {
      const originalUriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);

      return (env: 'dev' | 'stg' | 'prod', region: 'EU' | 'NA' = 'NA') => {
        if (isQA) {
          return 'https://cloud.qa.api.trimblecloud.com';
        }
        return originalUriFactory(env, region);
      };
    },
  }
);

// Override CONTENT_BASE_URI to use the new factory
export const CONTENT_BASE_URI = new InjectionToken<string>('CONTENT_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(CONTENT_HOST_OVERRIDE_URI);
    const uriFactory = inject(OVERRIDDEN_TRIMBLE_CLOUD_API_URI_FACTORY);
    let buildingDataApiURI = uriFactory(inject(ENVIRONMENT_TYPE));

    //return 'https://localhost:31798'; // uncomment this line to use localhost for testing
    return `${serviceHostOverrideURI || buildingDataApiURI}/construction-content/industry-data-link/v1`;
  },
});

export const CONTENT_HOST_OVERRIDE_URI = new InjectionToken<string>('CONTENT_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const ALLOW_BASIC_ACCESS_FOR_USERS_WITHOUT_LICENSE = new InjectionToken<boolean>(
  'Feature flag: enable limited VendorWeb3D access for authenticated Trimble ID users without active license',
  { providedIn: 'root', factory: () => true } // default = true
);
