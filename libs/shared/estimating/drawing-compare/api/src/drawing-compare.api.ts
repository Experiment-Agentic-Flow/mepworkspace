import { Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { DrawingCompareContext } from '@hcworkspace/shared/estimating/drawing-compare/model';

/**
 * `DrawingCompareApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingCompareApi {
  /**
   * The value indicating the drawing compare active context.
   */
  activeContext: Signal<DrawingCompareContext>;

  /**
   * Emits the value indicating if drawing compare side panel is open or not.
   */
  drawingCompareMode$: Observable<boolean>;

  /**
   * The value indicating if drawing compare side panel is open or not.
   */
  readonly drawingCompareMode: Signal<boolean>;

  /**
   * `true` if currently drawings are being aligned, `false` otherwise.
   *
   * The user can enter this mode by choosing 2 active drawings to align or by selecting an existing drawing overlay to
   * realign. The alignment can be automatic or manual, and is performed on a screen separate from the graphical
   * takeoff one.
   */
  readonly isAlignmentInProgress: Signal<boolean>;

  /**
   * Set the drawing compare context to none.
   */
  abstract closeContext(): void;

  /**
   * Set the drawing compare context to manual align step 2.
   */
  abstract manualAlignStep2(): void;

  /**
   * Set the drawing compare side panel.
   */
  abstract setDrawingCompareMode(value: boolean): void;
}
