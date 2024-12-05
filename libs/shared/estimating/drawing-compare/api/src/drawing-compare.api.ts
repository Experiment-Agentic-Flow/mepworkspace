import { Signal } from '@angular/core';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareContext, DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';

/**
 * `DrawingCompareApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingCompareApi {

  /**
   * The active drawing compare context.
   */
  readonly activeContext: Signal<DrawingCompareContext>;

  /**
   * The value indicating if drawing compare side panel is open or not.
   */
  readonly drawingCompareMode: Signal<boolean>;

  /**
   * The current drawing compare config.
   */
  readonly drawingCompareConfig: Signal<DrawingCompareConfig>;

  /**
   * Set the drawing compare alignment mode.
   */
  abstract setDrawingCompareAlignmentMode(drawingCompareContextType: DrawingCompareContextType): void;

  /**
   * Set the drawing compare side panel.
   */
  abstract setDrawingCompareMode(value: boolean): void;

  /**
   * Set the drawing compare config.
   */
  abstract setDrawingCompareConfig(drawingCompareConfig: DrawingCompareConfig): void;
}
