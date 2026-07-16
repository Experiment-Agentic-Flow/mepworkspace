import { InjectionToken } from '@angular/core';

/**
 * Base URI for Corsa API endpoints used by fabui-design libraries.
 * App-level providers should override this token per environment.
 */
export const FABUI_DESIGN_CORSA_API_URI = new InjectionToken<string>('FABUI_DESIGN_CORSA_API_URI', {
  providedIn: 'root',
  factory: () => 'https://dev-corsaapi.mepdevelopment.net/corsaservice',
});

