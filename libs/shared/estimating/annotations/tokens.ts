import { InjectionToken } from '@angular/core';

export const MEASUREMENT_REPORT_URI = new InjectionToken<string>('MEASUREMENT_REPORT_URI', {
  providedIn: 'root',
  factory: () => {
    return 'https://dev-services.trimbleplatform.ninja/measurementreports';
  },
});
