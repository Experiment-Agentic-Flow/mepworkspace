import { Inject, Injectable, InjectionToken, Optional, signal, Signal } from '@angular/core';

export interface GraphicalTakeoffSettingsConfig {
  readonly feature_FEA_MEP_CORE?: Signal<boolean>;
}

export const GRAPHICAL_TAKEOFF_SETTINGS_CONFIG = new InjectionToken<GraphicalTakeoffSettingsConfig>(
  'GRAPHICAL_TAKEOFF_SETTINGS_CONFIG'
);

export function provideGraphicalTakeoffSettingsConfig(configFactory: () => GraphicalTakeoffSettingsConfig) {
  return { provide: GRAPHICAL_TAKEOFF_SETTINGS_CONFIG, useFactory: configFactory };
}

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffFSettingsFeatures {
  constructor(@Optional() @Inject(GRAPHICAL_TAKEOFF_SETTINGS_CONFIG) private config: GraphicalTakeoffSettingsConfig) {}

  readonly feature_FEA_MEP_CORE = this.config?.feature_FEA_MEP_CORE || signal(false);
}
