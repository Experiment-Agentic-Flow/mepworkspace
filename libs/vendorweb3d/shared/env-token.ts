import { inject, InjectionToken } from '@angular/core';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

export const PLATFORM_ENV = new InjectionToken<string>('PLATFORM_ENV', {
  providedIn: 'root',
  factory: () => {
    return inject(ENVIRONMENT_TYPE);
  },
});
