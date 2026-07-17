import { InjectionToken, inject } from '@angular/core';

type EnvironmentRegionUriFactory = (env: 'dev' | 'stg' | 'prod', region?: 'NA' | 'EU') => string;

/**
 * The current environment in which the application is running
 */
export const ENVIRONMENT_TYPE = new InjectionToken<'dev' | 'stg' | 'prod'>('ENVIRONMENT_TYPE');

/**
 * The current region in which the application is running
 */
export const ENVIRONMENT_REGION = new InjectionToken<'NA' | 'EU'>('ENVIRONMENT_REGION');

/**
 * The application ID of the current application
 */
export const ENVIRONMENT_APPLICATION_ID = new InjectionToken<string>('ENVIRONMENT_APPLICATION_ID', {
  providedIn: 'root',
  factory: () => {
    const applicationId = inject(ENVIRONMENT_APPLICATION_ID);
    if (!applicationId) {
      throw new Error('Application ID is not set');
    }
    return applicationId;
  },
});

/**
  URI for making requests to platform services

  If your service is deployed in a static region then use the PLATFORM_SERVICES_URI_FACTORY and specify explicitly
**/
export const PLATFORM_SERVICES_URI = new InjectionToken<string>('PLATFORM_SERVICES_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);

    if (env === 'prod' && region === 'EU') {
      return 'https://euservices.trimbleplatform.com';
    } else {
      return platformServicesNaTokenFactory();
    }
  },
});

/**
 * @deprecated - Use PLATFORM_SERVICES_URI_FACTORY instead
 **/
export const PLATFORM_SERVICES_NA_URI = new InjectionToken<string>('PLATFORM_SERVICES_NA_URI', {
  providedIn: 'root',
  factory: platformServicesNaTokenFactory,
});
export function platformServicesNaTokenFactory() {
  const env = inject(ENVIRONMENT_TYPE);
  switch (env) {
    case 'prod':
      return 'https://services.trimbleplatform.com';
    case 'stg':
      return 'https://stg-services.trimbleplatform.ninja';
    case 'dev':
      return 'https://dev-services.trimbleplatform.ninja';
    default:
      throw new Error(`Unsupported environment type: ${env}`);
  }
}

/**
  URI factory for platform services hosted within AWS
**/
export const PLATFORM_SERVICES_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'PLATFORM_SERVICES_URI_FACTORY',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
            return 'https://dev-services.trimbleplatform.ninja';
          case 'stg':
            return 'https://stg-services.trimbleplatform.ninja';
          case 'prod':
            return region === 'EU' ? 'https://euservices.trimbleplatform.com' : 'https://services.trimbleplatform.com';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
  URI factory for platform services hosted within Azure
**/
export const PLATFORM_SERVICES_AZURE_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'PLATFORM_SERVICES_AZURE_URI_FACTORY',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
            return 'https://dev-services.mepdevelopment.net';
          case 'stg':
            return 'https://stg-services.mepdevelopment.net';
          case 'prod':
            return region === 'EU' ? 'https://euservices.trimbleplatform.net' : 'https://services.trimbleplatform.net';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
  URI factory for the Trimble Cloud API
**/
export const TRIMBLE_CLOUD_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'TRIMBLE_CLOUD_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
            return 'https://cloud.dev.api.trimblecloud.com';
          case 'stg':
            return 'https://cloud.stage.api.trimblecloud.com';
          case 'prod':
            return region === 'EU' ? 'https://eu1.api.trimble.com' : 'https://cloud.api.trimble.com';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
 * URI factory for the Trimble Cloud Stage Default API.
 *
 * **⚠ NA (US) region only — not functional for EU or other regions.**
 **/
export const TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT = new InjectionToken<EnvironmentRegionUriFactory>(
  'TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
          case 'stg':
            return 'https://cloud.stage.api.trimblecloud.com';
          case 'prod':
            return region === 'EU' ? 'https://eu1.api.trimble.com' : 'https://cloud.api.trimble.com';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
 * URI factory for the Trimble US East API.
 *
 * **⚠ NA (US East) region only — not functional for EU or other regions.**
 **/
export const TRIMBLE_US_EAST_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'TRIMBLE_US_EAST_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, _region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
          case 'stg':
            return 'https://us-east.stage.api.trimblecloud.com';
          case 'prod':
            return 'https://us-east.api.trimble.com';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
 * URI factory for the Trimble Cloud IAM API.
 *
 * **⚠ NA region only — EU, EU-GB support not yet available.**
 * IAM is currently deployed in the US (NA) region only. Upcoming releases
 * will expand support to additional regions, at which point this factory
 * will be updated to resolve region-specific endpoints.
 **/
export const TRIMBLE_CLOUD_IAM_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'TRIMBLE_CLOUD_IAM_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
          case 'stg':
            return 'https://cloud.stage.api.trimblecloud.com';
          case 'prod':
            // Currently available in NA region only, EU will fall back to NA endpoint.
            // See https://docs.trimblecloud.com/identity-and-access-management/content/reference/geoisolation/
            return 'https://cloud.api.trimble.com';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
  URI factory for the Trimble Organizer API
**/
export const TRIMBLE_ORGANIZER_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'TRIMBLE_ORGANIZER_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
          case 'stg':
            return 'https://org-api.us-east-1.stage.connect.trimble.com';
          case 'prod':
            return region === 'EU'
              ? 'https://org-api.eu-west-1.connect.trimble.com'
              : 'https://org-api.us-east-1.connect.trimble.com';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
  URI factory for the Trimble Connect PSet API
**/
export const TRIMBLE_PSET_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'TRIMBLE_PSET_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory:
      () =>
      (env: string, region: 'EU' | 'NA' = 'NA') => {
        switch (env) {
          case 'dev':
          case 'stg':
            return 'https://pset-api.us-east-1.stage.connect.trimble.com';
          case 'prod':
            return region === 'EU'
              ? 'https://pset-api.eu-west-1.connect.trimble.com'
              : 'https://pset-api.us-east-1.connect.trimble.com';
          default:
            throw new Error(`Unsupported environment type: ${env}`);
        }
      },
  }
);

/**
  URI factory for the Trimble Connect Ecom API
**/
export const TRIMBLE_CONNECT_ECOM_API_URI_FACTORY = new InjectionToken<EnvironmentRegionUriFactory>(
  'TRIMBLE_CONNECT_ECOM_API_URI_FACTORY',
  {
    providedIn: 'root',
    factory: () => (env: string) => {
      switch (env) {
        case 'dev':
        case 'stg':
          return 'https://ecom.stage.connect.trimble.com';
        case 'prod':
          return 'https://ecom.connect.trimble.com';
        default:
          throw new Error(`Unsupported environment type: ${env}`);
      }
    },
  }
);

/**
  URI factory for the Trimble Connect Files and Folders API
**/
export const TRIMBLE_CONNECT_API_URI = new InjectionToken<string>('TRIMBLE_CONNECT_API_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);

    switch (env) {
      case 'dev':
      case 'stg':
        return 'https://app.stage.connect.trimble.com/tc/api/2.0';
      case 'prod':
        return region === 'EU'
          ? 'https://app21.connect.trimble.com/tc/api/2.0'
          : 'https://app.connect.trimble.com/tc/api/2.0';
      default:
        throw new Error(`Unsupported environment type: ${env}`);
    }
  },
});

/**
  URI factory for the Trimble Model Files and Folders API
**/
export const TRIMBLE_MODEL_API_URI = new InjectionToken<string>('TRIMBLE_MODEL_API_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);

    switch (env) {
      case 'dev':
      case 'stg':
        return 'https://model-api11.stage.connect.trimble.com';
      case 'prod':
        return region === 'EU' ? 'https://model-api21.connect.trimble.com' : 'https://model-api11.connect.trimble.com';
      default:
        throw new Error(`Unsupported environment type: ${env}`);
    }
  },
});
