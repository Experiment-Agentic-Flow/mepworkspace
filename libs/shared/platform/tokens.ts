import { InjectionToken, inject } from '@angular/core';

/*
  The current environment that the application is running in.
*/
export const ENVIRONMENT_TYPE = new InjectionToken<'dev' | 'stg' | 'prod' | 'prod-eu'>('ENVIRONMENT_TYPE');

/*
  Base URI for making requests to platform services.
*/
export const PLATFORM_SERVICES_URI = new InjectionToken<string>('PLATFORM_SERVICES_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    switch (env) {
      case 'prod-eu':
        return 'https://euservices.trimbleplatform.com';
      default:
        return platformServicesNaTokenFactory();
    }
  },
});

/*
  Base URI for making requests to platform services deployed within North America.
  This token is required for services that do not have multi region deployment and are fixed to 
  North America regardless of the environment e.g. Authorization, License, Featureflags.

  If your service is deployed across regions then the PLATFORM_SERVICES_URI is the appropriate token to use.
*/
export const PLATFORM_SERVICES_NA_URI = new InjectionToken<string>('PLATFORM_SERVICES_NA_URI', {
  providedIn: 'root',
  factory: platformServicesNaTokenFactory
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