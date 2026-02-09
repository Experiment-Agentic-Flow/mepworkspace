import { InjectionToken } from '@angular/core';

/**
 * Injection token for the Trimble Profile API base URL.
 * Each app should provide this token with their environment-specific configuration.
 *
 * @example
 * // In app.module.ts or app.config.ts
 * providers: [
 *   { provide: PROFILE_API_URL, useValue: environment.trimbleProfileApiUri }
 * ]
 */
export const PROFILE_API_URL = new InjectionToken<string>('PROFILE_API_URL', {
  providedIn: 'root',
  factory: () => {
    console.warn('PROFILE_API_URL not provided. Using default mock URL.');
    return '';
  }
});

/**
 * Injection token for the Trimble My Profile web URL.
 * Used to open the user's profile management page in a new window.
 * Each app should provide this token with their environment-specific configuration.
 *
 * @example
 * // In app.module.ts or app.config.ts
 * providers: [
 *   { provide: MY_TRIMBLE_PROFILE_URL, useValue: environment.myTrimbleProfileUrl }
 * ]
 */
export const MY_TRIMBLE_PROFILE_URL = new InjectionToken<string>('MY_TRIMBLE_PROFILE_URL', {
  providedIn: 'root',
  factory: () => {
    console.warn('MY_TRIMBLE_PROFILE_URL not provided. Using default URL.');
    return '';
  }
});
