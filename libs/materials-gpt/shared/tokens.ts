import { InjectionToken, inject } from '@angular/core';
import { ENVIRONMENT_TYPE, TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT } from '@hcworkspace/shared/platform/tokens';

type EnvironmentRegionUriFactory = (env: 'dev' | 'stg' | 'prod', region?: 'NA' | 'EU') => string;

export const OVERRIDDEN_TRIMBLE_CLOUD_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'OVERRIDDEN_TRIMBLE_CLOUD_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory: () => {
      const originalUriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT);

      return (env: 'dev' | 'stg' | 'prod', region: 'EU' | 'NA' = 'NA') => {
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
    const env = inject(ENVIRONMENT_TYPE);
    let buildingDataApiURI = uriFactory(env);
    const assistantPath = env === 'dev' ? 'purchasing-assistant-dev' : 'purchasing-assistant';
    return `${serviceHostOverrideURI || buildingDataApiURI}/materials/${assistantPath}/v1`;
  },
});

export const CONTENT_HOST_OVERRIDE_URI = new InjectionToken<string>('CONTENT_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
