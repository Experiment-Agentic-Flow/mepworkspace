import { InjectionToken, inject } from '@angular/core';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

export const PROFILES_BASE_URI = new InjectionToken<string>('PROFILES_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(PROFILES_HOST_OVERRIDE_URI);
    const uriFactory = inject(CUSTOM_TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE))}`;

    return `${serviceHostOverrideURI || cloudApiURI}`;
  },
});

export const PROFILES_HOST_OVERRIDE_URI = new InjectionToken<string>('PROFILES_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const CUSTOM_TRIMBLE_CLOUD_API_URI_FACTORY = new InjectionToken<(env: 'dev' | 'stg' | 'prod') => string>(
  'CUSTOM_TRIMBLE_CLOUD_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory: () => (env: string) => {
      switch (env) {
        //the Profiles service is only used by the Supplier Xchange application.
        //We decided that this app will use the stg environment of the service in both ui environments(dev and stg)
        case 'dev':
        case 'stg':
          return 'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage';
        case 'prod':
          return 'https://cloud.api.trimble.com/access-management';
        default:
          throw new Error(`Unsupported environment type: ${env}`);
      }
    },
  }
);
