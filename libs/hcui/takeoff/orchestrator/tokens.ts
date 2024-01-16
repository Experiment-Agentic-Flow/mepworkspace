import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const TAKEOFF_ORCHESTRATOR_BASE_URI = new InjectionToken<string>('TAKEOFF_ORCHESTRATOR_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(TAKEOFF_ORCHESTRATOR_HOST_OVERRIDE_URI);

    return `${serviceHostOverrideURI || platformServicesURI}/takeofforchestrators/takeofforchestrator`;
  },
});

export const TAKEOFF_ORCHESTRATOR_HOST_OVERRIDE_URI = new InjectionToken<string>('TAKEOFF_ORCHESTRATOR_HOST_OVERRIDE_URI', {
  providedIn: 'root',
  factory: () => '',
});

export const DEFAULT_TAKEOFF_SAGA_HUB_CONFIG = {
  takeoffSagaHubConfig: { hubName: '', url: '' }
};

export const TAKEOFF_SAGA_HUB_CONFIG_BASE = new InjectionToken<{ hubName: string; url: string }>('TAKEOFF_SAGA_HUB_CONFIG_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(TAKEOFF_SAGA_HUB_CONFIG_OVERRIDE);

    return {
      hubName: 'TakeoffHub',
      url: `${serviceHostOverrideURI || platformServicesURI}/takeofforchestrators/takeoffhub`,
    };
  },
});

export const TAKEOFF_SAGA_HUB_CONFIG_OVERRIDE = new InjectionToken<string>('TAKEOFF_SAGA_HUB_CONFIG_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});
