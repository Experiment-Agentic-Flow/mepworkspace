import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const TAKEOFF_ORCHESTRATOR_URI_BASE = new InjectionToken<string>('TAKEOFF_ORCHESTRATOR_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(TAKEOFF_ORCHESTRATOR_HOST_URI_OVERRIDE);

    return `https://localhost:57947/takeofforchestrators/takeofforchestrator`;
  },
});

export const TAKEOFF_ORCHESTRATOR_HOST_URI_OVERRIDE = new InjectionToken<string>('TAKEOFF_ORCHESTRATOR_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const TAKEOFF_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>('TAKEOFF_SAGA_HUB_HOST_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE);

    return {
      hubName: 'TakeoffHub',
      url: `https://localhost:57947/takeofforchestrators/takeoffhub`,
    };
  },
});

export const TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>('TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
