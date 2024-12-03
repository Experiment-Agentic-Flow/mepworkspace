import { Signal } from '@angular/core';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * `DrawingCompareApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingCompareApi {
  /**
   * The value indicating if drawing compare side panel is open or not.
   */
  drawingCompareMode: Signal<boolean>;

  /**
   * The current drawing compare config.
   */
  drawingCompareConfig: Signal<DrawingCompareConfig>;

  /**
   * Toggles the drawing compare side panel.
   */
  abstract setDrawingCompareMode(value: boolean): void;

  /**
   * Set the drawing compare config.
   */
  abstract setDrawingCompareConfig(drawingCompareConfig: DrawingCompareConfig): void;
}
