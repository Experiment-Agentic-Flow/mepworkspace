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

export const CONTENT_BASE_URI = new InjectionToken<string>('CONTENT_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(CONTENT_HOST_OVERRIDE_URI);
    const uriFactory = inject(OVERRIDDEN_TRIMBLE_CLOUD_API_URI_FACTORY);
    const env = inject(ENVIRONMENT_TYPE);
    const buildingDataApiURI = uriFactory(env);
    const sourcingPath = env === 'dev' ? 'publications-dev' : env === 'stg' ? 'publications-stage' : 'publications';

    return `${serviceHostOverrideURI || buildingDataApiURI}/building-materials/${sourcingPath}/v1`;
  },
});

export const CONTENT_HOST_OVERRIDE_URI = new InjectionToken<string>('CONTENT_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});
