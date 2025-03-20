import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const COPYJOB_ORCHESTRATOR_URI_BASE = new InjectionToken<string>('COPYJOB_ORCHESTRATOR_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/copyjoborchestrators`;
  },
});

export const COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE = new InjectionToken<string>('COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const COPYJOB_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>('COPYJOB_SAGA_HUB_HOST_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(COPYJOB_SAGA_HUB_HOST_URI_OVERRIDE);

    return {
      hubName: 'createEstimateHub',
      url: `${serviceHostOverrideURI || platformServicesURI}/copyjoborchestrators/createEstimateHub`,
    };
  },
});

export const COPYJOB_SAGA_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>('COPYJOB_SAGA_HUB_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const ESTIMATE_DATA_BASE_URI = new InjectionToken<string>('ESTIMATE_DATA_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ESTIMATE_DATA_HOST_URI_OVERRIDE);

    return `${serviceHostOverrideURI || platformServicesURI}/estimatedata`; 
  },
});

export const ESTIMATE_DATA_HOST_URI_OVERRIDE = new InjectionToken<string>('ESTIMATE_DATA_URI_BASE_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});

export const ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>('ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(ESTIMATE_DATA_SAGA_HUB_HOST_URI_OVERRIDE);

    return {
      hubName: 'createEstimateHub',
      url: `${serviceHostOverrideURI || platformServicesURI}/estimatedata/createEstimateHub`,
    };
  },
});

export const ESTIMATE_DATA_SAGA_HUB_HOST_URI_OVERRIDE = new InjectionToken<string>('ESTIMATE_DATA_SAGA_HUB_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '',
});