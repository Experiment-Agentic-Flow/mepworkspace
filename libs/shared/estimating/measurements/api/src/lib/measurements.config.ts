import { Inject, Injectable, Optional, signal } from '@angular/core';
import { InjectionToken, Signal } from '@angular/core';

interface MeasurementsConfig {
  readonly feature_inAppSummary?: Signal<boolean>;
}

const MEASUREMENTS_CONFIG = new InjectionToken<MeasurementsConfig>('MEASUREMENTS_CONFIG');

export function provideMeasurementsConfig(configFactory: () => MeasurementsConfig) {
  return { provide: MEASUREMENTS_CONFIG, useFactory: configFactory };
}

@Injectable({
  providedIn: 'root',
})
export class MeasurementsFeatures {
  constructor(@Optional() @Inject(MEASUREMENTS_CONFIG) private config: MeasurementsConfig) {}

  readonly inAppSummary = this.config?.feature_inAppSummary || signal(false);
}
