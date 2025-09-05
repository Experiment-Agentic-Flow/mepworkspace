import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

export interface DrawingsConfig {
  handleScaleChange?: (newScale: Scale, drawingId: string, estimateId: string, scaleMultiplier: number) => void;
  /**
   * Determines whether a spinner should be shown during scale change operations.
   * Default is false. Applications can set this to true if they need spinner behavior.
   */
  showSpinnerDuringScaleChange?: boolean;
}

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

  get handleScaleChange() {
    return this.config?.handleScaleChange
      ? (newScale: Scale, drawingId: string, estimateId: string, scaleMultiplier: number) =>
          this.config.handleScaleChange!(newScale, drawingId, estimateId, scaleMultiplier)
      : undefined;
  }

  get showSpinnerDuringScaleChange(): boolean {
    return this.config?.showSpinnerDuringScaleChange ?? false;
  }
}
