import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT,
} from '@hcworkspace/shared/platform/tokens';

export const ADMIN_ASSIST_BASE_URI = new InjectionToken<string>('ADMIN_ASSIST_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(ADMIN_ASSIST_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT);
    const environment = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const basePath = environment === 'prod' ? 'admin-assist' : `admin-assist-${environment}`;

    let cloudApiURI = `${uriFactory(environment, region)}/${basePath}`;

    return `${serviceHostOverrideURI || cloudApiURI}/v1`;
  },
});

export const ADMIN_ASSIST_HOST_OVERRIDE_URI = new InjectionToken<string>('ADMIN_ASSIST_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const ERP_REGISTRATION_BASE_URI = new InjectionToken<string>('ERP_REGISTRATION_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(ERP_REGISTRATION_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT);
    const environment = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const basePath = environment === 'prod' ? 'erp-registration' : `erp-registration-${environment}`;

    let cloudApiURI = `${uriFactory(environment, region)}/${basePath}`;

    return `${serviceHostOverrideURI || cloudApiURI}/v1`;
  },
});

export const ERP_REGISTRATION_HOST_OVERRIDE_URI = new InjectionToken<string>('ERP_REGISTRATION_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const DISTRIBUTOR_ONBOARDING_BASE_URI = new InjectionToken<string>('DISTRIBUTOR_ONBOARDING_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(DISTRIBUTOR_ONBOARDING_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT);
    const environment = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const basePath = environment === 'prod' ? 'distributor-onboarding' : `distributor-onboarding-${environment}`;

    let cloudApiURI = `${uriFactory(environment, region)}/${basePath}`;

    return `${serviceHostOverrideURI || cloudApiURI}/v1`;
  },
});

export const DISTRIBUTOR_ONBOARDING_HOST_OVERRIDE_URI = new InjectionToken<string>(
  'DISTRIBUTOR_ONBOARDING_HOST_OVERRIDE_URI',
  {
    providedIn: 'root',
    factory: () => '',
  }
);
