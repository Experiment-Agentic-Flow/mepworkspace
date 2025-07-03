
import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Observable, Subject } from 'rxjs';


export interface DrawingsConfig {
  handleScaleChange?: (newScale: Scale, drawingId: string, estimateId: string, scaleMultiplier: number) => void;
  scaleChangeCalled$?: Observable<boolean>;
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
  private scaleChangeCalledSubject = new Subject<boolean>();
  public scaleChangeCalled$ = this.scaleChangeCalledSubject.asObservable();

  constructor(@Optional() @Inject(DRAWINGS_CONFIG) private config?: DrawingsConfig) {}

  get handleScaleChange() {
    if (!this.config?.handleScaleChange) {
      return undefined;
    }
    // Wrap the original handleScaleChange to emit on the subject
    return (newScale: Scale, drawingId: string, estimateId: string, scaleMultiplier: number) => {
      this.scaleChangeCalledSubject.next(true);
      this.config.handleScaleChange!(newScale, drawingId, estimateId, scaleMultiplier);
    };
  }
}
