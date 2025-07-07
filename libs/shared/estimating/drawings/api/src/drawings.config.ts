import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Observable, Subject } from 'rxjs';


export interface DrawingsConfig {
  handleScaleChange?: (newScale: Scale, drawingId: string, estimateId: string, scaleMultiplier: number) => void;
  scaleChangeCalled$?: Observable<boolean>;
  /**
   * Determines whether a spinner should be shown during scale change operations.
   * Default is false. Applications can set this to true if they need spinner behavior.
   */
  showSpinnerDuringScaleChange?: boolean;
  /**
   * Event name to listen for when scale change completes successfully.
   * This allows applications to define their own success action without requiring direct imports.
   */
  scaleChangeSuccessActionType?: string;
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

    return (newScale: Scale, drawingId: string, estimateId: string, scaleMultiplier: number) => {
      this.scaleChangeCalledSubject.next(true);
      this.config.handleScaleChange!(newScale, drawingId, estimateId, scaleMultiplier);
    };
  }

  /**
   * @returns Whether a spinner should be shown during scale change operations.
   */
  get showSpinnerDuringScaleChange(): boolean {
    return this.config?.showSpinnerDuringScaleChange || false;
  }

  /**
   * @returns The action type to listen for when scale change completes successfully.
   */
  get scaleChangeSuccessActionType(): string | undefined {
    return this.config?.scaleChangeSuccessActionType;
  }
}
