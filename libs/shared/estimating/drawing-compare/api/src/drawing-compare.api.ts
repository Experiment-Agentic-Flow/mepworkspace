import { Signal } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * `DrawingCompareApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingCompareApi {
  /**
   * Show the new version overlay //TODO: Remove since it does not need to be public HON-29716
   */
  showNewVersionOverlay$: Observable<boolean | undefined>;

  /**
   * Emits the value indicating if drawing compare side panel is open or not.
   */
  drawingCompareMode$: Observable<boolean>;

  /**
   * The value indicating if drawing compare side panel is open or not.
   */
  drawingCompareMode: Signal<boolean>;

  /**
   * Toggle the new version drawing overlay //TODO: Remove since it does not need to be public HON-29716
   */
  abstract toggleNewVersionOverlay(value: boolean): void;

  /**
   * Toggles the drawing compare side panel
   */
  abstract setDrawingCompareMode(value: boolean): void;
}
