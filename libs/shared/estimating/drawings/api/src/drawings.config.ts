import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';

/**
 * Marker interface to indicate the HCUI application context.
 * Presence of this configuration indicates the code is running within HCUI.
 */
export interface DrawingsConfig {}

const DRAWINGS_CONFIG = new InjectionToken<DrawingsConfig>('DRAWINGS_CONFIG');

export function provideDrawingsConfig(configFactory: () => DrawingsConfig) {
  return {
    provide: DRAWINGS_CONFIG,
    useFactory: configFactory,
  };
}

@Injectable({
  providedIn: 'root',
})
export class DrawingsConfigService {
  constructor(@Optional() @Inject(DRAWINGS_CONFIG) private config?: DrawingsConfig) {}

  /**
   * Returns true if running in HCUI application context (config is provided).
   */
  get isHcuiContext(): boolean {
    return this.config !== null && this.config !== undefined;
  }
}
