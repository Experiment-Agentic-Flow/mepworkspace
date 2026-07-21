import {
  ENVIRONMENT_REGION,
  ENVIRONMENT_TYPE,
  PLATFORM_SERVICES_URI,
  TRIMBLE_CONNECT_ECOM_API_URI_FACTORY,
  TRIMBLE_ORGANIZER_API_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';
import { InjectionToken, inject } from '@angular/core';

export const WBS_REFERENCE_DATA_BASE_URI = new InjectionToken<string>('WBS_REFERENCE_DATA_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(WBS_REFERENCE_DATA_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/wbsreferencedata`;
  },
});

export const WBS_REFERENCE_DATA_HOST_URI_OVERRIDE = new InjectionToken<string>('WBS_REFERENCE_DATA_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const ORGANIZER_URI = new InjectionToken<string>('ORGANIZER_URI', {
  providedIn: 'root',
  factory: () => {
    const organizerUriFactory = inject(TRIMBLE_ORGANIZER_API_URI_FACTORY);
    let organizerURI = `${organizerUriFactory(inject(ENVIRONMENT_TYPE), inject(ENVIRONMENT_REGION))}/v1`;

    return organizerURI;
  },
});

export const CONNECT_ECOM_URI = new InjectionToken<string>('CONNECT_ECOM_URI', {
  providedIn: 'root',
  factory: () => {
    const connectEcomUriFactory = inject(TRIMBLE_CONNECT_ECOM_API_URI_FACTORY);
    const connectEcomURI = `${connectEcomUriFactory(inject(ENVIRONMENT_TYPE))}/v1`;

    return connectEcomURI;
  },
});
