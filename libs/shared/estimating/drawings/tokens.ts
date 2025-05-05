import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';
import { Observable } from 'rxjs';

export const DRAWINGS_BASE_URI = new InjectionToken<string>('DRAWINGS_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServiceURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(DRAWINGS_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServiceURI}/drawings`;
  },
});

export const DRAWINGS_HOST_URI_OVERRIDE = new InjectionToken<string>('DRAWINGS_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const CONVERSION_BASE_URI = new InjectionToken<string>('CONVERSION_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServiceURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(CONVERSION_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServiceURI}/conversion`;
  },
});

export const CONVERSION_HOST_URI_OVERRIDE = new InjectionToken<string>('CONVERSION_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const NOTIFICATIONS_DOTNET_CORE_BASE_URI = new InjectionToken<string>('NOTIFICATIONS_DOTNET_CORE_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServiceURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(NOTIFICATIONS_DOTNET_CORE_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServiceURI}/signalr`;
  },
});

export const NOTIFICATIONS_DOTNET_CORE_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'NOTIFICATIONS_DOTNET_CORE_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);

export const VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>(
  'VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE',
  {
    providedIn: 'root',
    factory: () => {
      const drawingServiceURI = inject(DRAWINGS_BASE_URI);
      const serviceHostOverrideURI = inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_OVERRIDE);

      return {
        hubName: 'VersionDrawingHub',
        url: `${serviceHostOverrideURI || drawingServiceURI}/versiondrawinghub`,
      };
    },
  }
);

export const VERSION_DRAWINGS_SAGA_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>(
  'VERSION_DRAWINGS_SAGA_HUB_HOST_URI_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => '',
  }
);

export const SHARED_ESTIMATING_DRAWINGS_CONFIG = new InjectionToken<SharedEstimatingDrawingsConfig>(
  'SHARED_ESTIMATING_DRAWINGS_CONFIG' 
);

export interface SharedEstimatingDrawingsConfig {
  isNoDrawingRequired$: Observable<boolean>;
  documentManagerRouteLink: string | undefined;
  enableTrimbleConnectProjects$: Observable<boolean>;
}