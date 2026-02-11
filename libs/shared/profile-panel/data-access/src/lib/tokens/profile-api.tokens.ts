import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT,
} from '@hcworkspace/shared/platform/tokens';

/**
 * Injection token for the Trimble Profile API base URL.
 * Automatically resolves based on ENVIRONMENT_TYPE and ENVIRONMENT_REGION.
 *
 */
export const PROFILE_API_URL = new InjectionToken<string>('PROFILE_API_URL', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const uriFactory = inject(TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT);

    const baseUri = uriFactory(env, region);
    const path = env === 'prod' ? '/access-management/1.0' : '/tcloud-profiles-stage/1.0';
    return `${baseUri}${path}`;
  },
});

/**
 * Injection token for the Trimble My Profile web URL.
 * Used to open the user's profile management page in a new window.
 *
 * @returns
 * - dev/stg: `https://stage.myprofile.trimblecloud.com`
 * - prod: `https://myprofile.trimble.com`
 */
export const MY_TRIMBLE_PROFILE_URL = new InjectionToken<string>('MY_TRIMBLE_PROFILE_URL', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    return env === 'prod' ? 'https://myprofile.trimble.com' : 'https://stage.myprofile.trimblecloud.com';
  },
});
