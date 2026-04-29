import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_REGION,
  ENVIRONMENT_TYPE,
  PLATFORM_SERVICES_URI,
  //PLATFORM_SERVICES_AZURE_URI_FACTORY
} from '@hcworkspace/shared/platform/tokens';

export const FEATURE_FLAGS_BASE_URI = new InjectionToken<string>('FEATURE_FLAGS_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    return `${platformServicesURI}/featureflags`;
  },
});

export const API_SERVICE_BASE_URI = new InjectionToken<string>('API_SERVICE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    // Use Azure hosted URIs
    type EnvironmentRegionUriFactory = (env: 'dev' | 'stg' | 'prod', region?: 'NA' | 'EU') => string;
    const PLATFORM_SERVICES_AZURE_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
      'PLATFORM_SERVICES_AZURE_URI_FACTORY',
      {
        providedIn: 'root',
        factory:
          () =>
          (env: string, region: 'EU' | 'NA' = 'NA') => {
            switch (env) {
              case 'dev':
                const useLocalCorsaAPIPort = ''; // Set to port no. (e.g. '63177') to use local Corsa API for development/testing
                return useLocalCorsaAPIPort
                  ? `https://localhost:${useLocalCorsaAPIPort}/corsaservice/`
                  : 'https://dev-corsaapi.mepdevelopment.net'; //https://dev-services.mepdevelopment.net

              case 'stg':
                return 'https://stg-corsaapi.mepdevelopment.net'; //https://stg-services.mepdevelopment.net

              case 'prod':
                return region === 'EU'
                  ? 'https://corsaapi.trimbleplatform.net' // https://euservices.trimbleplatform.net
                  : 'https://corsaapi.trimbleplatform.net'; // https://services.trimbleplatform.net

              default:
                throw new Error(`Unsupported environment type: ${env}`);
            }
          },
      }
    );

    const apiUriFactory = inject(PLATFORM_SERVICES_AZURE_URI_FACTORY);
    return `${apiUriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/corsaservice`;
  },
});
