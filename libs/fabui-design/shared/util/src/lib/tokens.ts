import { InjectionToken } from '@angular/core';

/**
 * Base URI for Corsa API endpoints used by fabui-design libraries.
 * App-level providers should override this token per environment.
 */
export const FABUI_DESIGN_CORSA_API_URI = new InjectionToken<string>('FABUI_DESIGN_CORSA_API_URI', {
  providedIn: 'root',
  factory: () => 'https://dev-corsaapi.mepdevelopment.net/corsaservice',
});

/**
 * URL for the remote fab-viewer-host iframe application.
 * App-level providers should override this token when a remote host is available.
 */
export const FABUI_DESIGN_3D_VIEWER_REMOTE_URL = new InjectionToken<string>('FABUI_DESIGN_3D_VIEWER_REMOTE_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:4202',
});

