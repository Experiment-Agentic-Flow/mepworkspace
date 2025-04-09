import { Inject, Injectable, InjectionToken, Optional, signal, Signal } from '@angular/core';

interface SharedGraphicalTakeoffConfig {
  readonly feature_addersElevation?: Signal<boolean>;
  readonly feature_areaTool?: Signal<boolean>;
  readonly feature_debugPanel?: Signal<boolean>;
  readonly feature_mergeSplit?: Signal<boolean>;
  readonly feature_multiPage?: Signal<boolean>;
}

const SHARED_GRAPHICAL_TAKEOFF_CONFIG = new InjectionToken<SharedGraphicalTakeoffConfig>(
  'SHARED_GRAPHICAL_TAKEOFF_CONFIG'
);

export function provideSharedGraphicalTakeoffConfig(configFactory: () => SharedGraphicalTakeoffConfig) {
  return { provide: SHARED_GRAPHICAL_TAKEOFF_CONFIG, useFactory: configFactory };
}

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffFeatures {
  constructor(@Optional() @Inject(SHARED_GRAPHICAL_TAKEOFF_CONFIG) private config: SharedGraphicalTakeoffConfig) {}

  readonly addersElevation = this.config?.feature_addersElevation || signal(false);
  readonly areaTool = this.config?.feature_areaTool || signal(false);
  readonly debugPanel = this.config?.feature_debugPanel || signal(false);
  readonly mergeSplit = this.config?.feature_mergeSplit || signal(false);
  readonly multiPage = this.config?.feature_multiPage || signal(false);
}
