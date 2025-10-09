import { inject, InjectionToken } from '@angular/core';
import { ENVIRONMENT_TYPE, ENVIRONMENT_REGION } from '@hcworkspace/shared/platform/tokens';

export const LC_MESSAGE_URI = new InjectionToken<string>('LC_MESSAGE_URI', {
  providedIn: 'root',
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE);
    const region = inject(ENVIRONMENT_REGION);

    switch (env) {
      case 'prod': {
        return region === 'EU'
          ? 'https://livecount.trimble.eu/notifications'
          : 'https://livecount.trimble.com/notifications';
      }
      case 'stg': {
        return 'https://stg-portal.mepdevelopment.com/notifications';
      }
      default: {
        return 'https://dev-portal.mepdevelopment.com/notifications';
        // return 'http://localhost:4972';
      }
    }
  },
});

export const LC_MESSAGE_HUB_NAME = 'NotificationHub';
