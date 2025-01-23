import { Signal } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * `DrawingCompareApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingCompareApi {

  /**
   * Emits the value indicating if drawing compare side panel is open or not.
   */
  drawingCompareMode$: Observable<boolean>;

  /**
   * The value indicating if drawing compare side panel is open or not.
   */
  readonly drawingCompareMode: Signal<boolean>;

  /**
   * Set the drawing compare side panel.
   */
  abstract setDrawingCompareMode(value: boolean): void;

  /**
   * Set the drawing compare manual align next state.
   */
  abstract manualAlignNext(): void;
}
