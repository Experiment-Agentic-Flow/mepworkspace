import { InjectionToken, inject } from '@angular/core';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

export const API_SERVICE_BASE_URI = new InjectionToken<string>('API_SERVICE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    type EnvironmentRegionUriFactory = (env: 'dev' | 'stg' | 'prod', region?: 'NA' | 'EU') => string;
    const PLATFORM_SERVICES_AZURE_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
      'PLATFORM_SERVICES_AZURE_URI_FACTORY',
      {
        providedIn: 'root',
        factory:
          () =>
          (env: string, region: 'EU' | 'NA' = 'NA') => {
            switch (env) {
              case 'dev': {
                const useLocalCorsaAPIPort = '';
                return useLocalCorsaAPIPort
                  ? `https://localhost:${useLocalCorsaAPIPort}`
                  : 'https://dev-corsaapi.mepdevelopment.net';
              }
              case 'stg':
                return 'https://stg-corsaapi.mepdevelopment.net';
              case 'prod':
                return region === 'EU'
                  ? 'https://corsaapi.trimbleplatform.net'
                  : 'https://corsaapi.trimbleplatform.net';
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