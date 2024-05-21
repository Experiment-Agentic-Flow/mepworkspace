import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
} from '@hcworkspace/shared/platform/tokens';

export const TOPAZ_DISCOVERY_URI = new InjectionToken<string>('TOPAZ_DISCOVERY_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);

    switch (env) {
      case 'dev':
      case 'stg':
        return 'https://cloud.stage.api.trimblecloud.com/topaz';
      case 'prod':
        return 'https://cloud.api.trimble.com/topaz';
      default:
        throw new Error(`Unsupported environment type: ${env}`);
    }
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
        return 'https://cloud.api.trimble.com/topaz/assembly/v3';
      default:
        throw new Error(`Unsupported environment type: ${env}`);
    }
  },
});
