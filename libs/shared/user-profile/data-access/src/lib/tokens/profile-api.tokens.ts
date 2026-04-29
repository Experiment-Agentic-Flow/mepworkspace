import { InjectionToken, inject } from '@angular/core';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
  TRIMBLE_CLOUD_IAM_API_URI_FACTORY,
} from '@hcworkspace/shared/platform/tokens';

/**
 * Injection token for the Trimble Profile API base URL.
 * Automatically resolves based on ENVIRONMENT_TYPE and ENVIRONMENT_REGION.
 *
 * Region availability (managed by TRIMBLE_CLOUD_IAM_API_URI_FACTORY):
 * - **NA** — available now.
 * - **UK** — upcoming (`https://eu-gb.api.trimble.com/platform/iam/1.0`); falls back to NA until live.
 * - **EU** — upcoming ('https://eu1.api.trimble.com/platform/iam/1.0'); falls back to NA until live.
 *
 * All regions use the `/platform/iam/1.0` path.
 *
 */
export const PROFILE_API_URL = new InjectionToken<string>('PROFILE_API_URL', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);
    const uriFactory = inject(TRIMBLE_CLOUD_IAM_API_URI_FACTORY);

    const baseUri = uriFactory(env, region);
    
    return `${baseUri}/platform/iam/1.0`;
  },
});

/**
 * Injection token for the Trimble My Profile web URL.
 * Used to open the user's profile management page in a new window.
 *
 * Resolves to:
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

/**
 * Trimble Privacy Notice URL
 */
export const TRIMBLE_PRIVACY_NOTICE_URL = new InjectionToken<string>('TRIMBLE_PRIVACY_NOTICE_URL', {
  providedIn: 'root',
  factory: () =>
    'https://www.trimble.com/en/our-commitment/responsible-business/data-privacy-and-security/data-privacy-center/privacy-notice',
});

/**
 * Trimble Terms of Use URL
 */
export const TRIMBLE_TERMS_OF_USE_URL = new InjectionToken<string>('TRIMBLE_TERMS_OF_USE_URL', {
  providedIn: 'root',
  factory: () => 'https://www.trimble.com/en/legal/terms-and-conditions/terms-of-use',
});

/**
 * Trimble California Notice at Collection URL
 */
export const TRIMBLE_CA_NOTICE_URL = new InjectionToken<string>('TRIMBLE_CA_NOTICE_URL', {
  providedIn: 'root',
  factory: () =>
    'https://www.trimble.com/en/our-commitment/responsible-business/data-privacy-and-security/data-privacy-center/ca-residents-notice-at-Collection',
});

/**
 * Trimble Privacy Choices URL
 */
export const TRIMBLE_PRIVACY_CHOICES_URL = new InjectionToken<string>('TRIMBLE_PRIVACY_CHOICES_URL', {
  providedIn: 'root',
  factory: () =>
    'https://www.trimble.com/en/our-commitment/responsible-business/data-privacy-and-security/data-privacy-center/your-privacy-choices',
});

/**
 * Trimble My Products URL
 */
export const MY_TRIMBLE_PRODUCTS_URL = new InjectionToken<string>('MY_TRIMBLE_PRODUCTS_URL', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    return env === 'prod' ? 'https://accounts.trimble.com/products' : 'https://stage.accounts.trimble.com/products';
  },
});

/**
 * Trimble Contact Support URL
 */
export const TRIMBLE_CONTACT_SUPPORT_URL = new InjectionToken<string>('TRIMBLE_CONTACT_SUPPORT_URL', {
  providedIn: 'root',
  factory: () =>
    'https://my.trimble.com/s/contactsupport',
});
