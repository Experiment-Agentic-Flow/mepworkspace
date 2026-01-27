import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';


/**
 * Configuration options for the Drawings module.
 */
export interface DrawingsConfig {}


/**
 * Injection token for DrawingsConfig.
 */
const DRAWINGS_CONFIG = new InjectionToken<DrawingsConfig>('DRAWINGS_CONFIG');


/**
 * Provides DrawingsConfig via a factory function.
 */
export function provideDrawingsConfig(configFactory: () => DrawingsConfig) {
  return {
    provide: DRAWINGS_CONFIG,
    useFactory: configFactory,
  };
}


/**
 * Service for accessing Drawings configuration.
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingsConfigService {
  constructor(@Optional() @Inject(DRAWINGS_CONFIG) private config?: DrawingsConfig) {}

  /**
   * Returns true if DrawingsConfig is provided, enabling external scale change handling.
   * When true, dispatch DrawingsEvents.externalScaleChangeRequested instead of handling scale changes directly.
   */
  get delegateScaleChangeHandling(): boolean {
    return this.config !== null && this.config !== undefined;
  }
}
