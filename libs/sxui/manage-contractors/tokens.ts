import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_API_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

export const CONTRACTOR_BASE_URI = new InjectionToken<string>('CONTRACTOR_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(CONTRACTOR_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/contractor/v1`;
  },
});

export const CONTRACTOR_HOST_OVERRIDE_URI = new InjectionToken<string>('CONTRACTOR_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const DISTRIBUTOR_FILE_BASE_URI = new InjectionToken<string>('DISTRIBUTOR_FILE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const serviceHostOverrideURI = inject(DISTRIBUTOR_FILE_HOST_OVERRIDE_URI);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY);
    let cloudApiURI = `${uriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/supplier-xchange`;

    return `${serviceHostOverrideURI || cloudApiURI}/distributor-file/v1`;
  },
});

export const DISTRIBUTOR_FILE_HOST_OVERRIDE_URI = new InjectionToken<string>('DISTRIBUTOR_FILE_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});