import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';

/**
 * Configuration options for the Drawings module.
 *
 * Use `provideDrawingsConfig(() => ({ ... }))` from your AppModule to set these values.
 * Example:
 * ```ts
 * provideDrawingsConfig(() => ({
 *   delegateScaleChangeHandling: true, // treat scale changes as externally handled
 *   showSpinnerDuringScaleChange: true,
 * }))
 * ```
 */
export interface DrawingsConfig {
  /**
   * When true, the Drawings feature will treat scale changes as being handled externally
   * by the host application. Consumers should interpret this flag as a boolean 'configured'
   * signal — e.g. emit an external event or take alternative flow — instead of applying
   * the scale change directly inside the Drawings UI.
   *
   * Note: this property is intentionally a boolean. The presence of `true` indicates
   * delegation is enabled; no function reference is required.
   */
  delegateScaleChangeHandling?: boolean;

  /**
   * When true, Drawings UI should display an application-level spinner while scale
   * change operations are in progress. Default is `false`.
   */
  showSpinnerDuringScaleChange?: boolean;
}

/**
 * Injection token for DrawingsConfig.
 */
const DRAWINGS_CONFIG = new InjectionToken<DrawingsConfig>('DRAWINGS_CONFIG');

/**
 * Provides DrawingsConfig via a factory function.
 *
 * This helper returns a provider suitable for placing into an `NgModule.providers`
 * array. The factory is called at DI-creation time and should return a small
 * plain object matching `DrawingsConfig`.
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
   * Returns true when the application has configured delegation for scale changes.
   *
   * When `true` the Drawings feature should treat scale changes as externally
   * handled (for example: emit a domain event or rely on host orchestration) rather
   * than applying them immediately in-component. The flag is intentionally simple
   * (boolean) so callers only need to check presence/true-ness.
   */
  get delegateScaleChangeHandling(): boolean {
    return this.config?.delegateScaleChangeHandling ?? false;
  }

  get showSpinnerDuringScaleChange(): boolean {
    return this.config?.showSpinnerDuringScaleChange ?? false;
  }
}
