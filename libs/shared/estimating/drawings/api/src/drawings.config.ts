import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

export interface DrawingsConfig {
  handleChangeScale?: (newScale: Scale, drawingId: string, scaleMultiplier: number) => void;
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

  handleChangeScale = this.config?.handleChangeScale;
}
