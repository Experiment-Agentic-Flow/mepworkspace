import { InjectionToken, inject } from '@angular/core';
import { PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';

export const CLOSEOUT_CONFIG_BASE_URI = new InjectionToken<string>('CLOSEOUT_CONFIG_BASE_URI', {
    providedIn: 'root',
    factory: () => {
        const platformServicesURI = inject(PLATFORM_SERVICES_URI);
        const serviceHostOverrideURI = inject(CLOSEOUT_CONFIG_HOST_URI_OVERRIDE);

        return `${serviceHostOverrideURI || platformServicesURI}/closeouts`;
    }
});

export const CLOSEOUT_CONFIG_HOST_URI_OVERRIDE = new InjectionToken<string>('CLOSEOUT_CONFIG_HOST_URI_OVERRIDE', {
    providedIn: 'root',
    factory: () => '',
});