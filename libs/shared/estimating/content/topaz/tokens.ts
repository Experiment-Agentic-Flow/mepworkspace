import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  PLATFORM_SERVICES_AZURE_URI_FACTORY,
  TRIMBLE_CLOUD_API_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const TOPAZ_DISCOVERY_URI = new InjectionToken<string>('TOPAZ_DISCOVERY_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    let environmentType;

    switch (env) {
      case 'dev':
      case 'stg':
        environmentType = 'stg';
        break;
      case 'prod':
        environmentType = 'prod';
        break;
      default:
        throw new Error(`Unsupported environment type: ${env}`);
    }

    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    return `${uriFactory(environmentType)}/topaz/discovery`;
  },
});

export const TOPAZ_ASSEMBLIES_URI = new InjectionToken<string>('TOPAZ_ASSEMBLIES_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);

    switch (env) {
      case 'dev':
      case 'stg':
        return 'https://stg-topaz.mepdevelopment.net/assembly';
      case 'prod':
        const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
        return `${uriFactory('prod')}/topaz/assembly/v3`;
      default:
        throw new Error(`Unsupported environment type: ${env}`);
    }
  },
});
