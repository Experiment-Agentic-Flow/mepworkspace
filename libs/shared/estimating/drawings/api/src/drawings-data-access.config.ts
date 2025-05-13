import { Inject, Injectable, InjectionToken, Optional, signal, Signal } from '@angular/core';

export interface DrawingsDataAccessConfig {
  readonly feature_onOrchestratorScaleChangeRequest?: Signal<boolean>;
}

export const DRAWINGS_DATA_ACCESS_CONFIG = new InjectionToken<DrawingsDataAccessConfig>('DRAWINGS_DATA_ACCESS_CONFIG');

export function provideDrawingsDataAccessConfig(configFactory: () => DrawingsDataAccessConfig) {
  return {
    provide: DRAWINGS_DATA_ACCESS_CONFIG,
    useFactory: configFactory,
  };
}

@Injectable({
  providedIn: 'root',
})
export class DrawingsDataAccessConfigService {
  constructor(@Optional() @Inject(DRAWINGS_DATA_ACCESS_CONFIG) private config?: DrawingsDataAccessConfig) {}

  readonly onOrchestratorScaleChangeRequest: Signal<boolean> =
    this.config?.feature_onOrchestratorScaleChangeRequest || signal(false);
}
