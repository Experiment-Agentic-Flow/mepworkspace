import { InjectionToken, inject } from '@angular/core';
// import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';
// import { PLATFORM_SERVICES_URI } from 'libs/shared/platform/tokens.ts';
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
