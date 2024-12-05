import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { Injectable } from '@angular/core';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * `DrawingCompareApiService`
 * Implements the DrawingCompareApi interface that provides access to drawing compare related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the DrawingCompareApi. It is not intended to be used directly.
 * Consumers should instead inject the DrawingCompareApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingCompareApiService implements DrawingCompareApi {
  readonly activeContext = this.drawingCompareFacade.activeContext;
  readonly drawingCompareMode = this.drawingCompareFacade.drawingCompareMode;
  readonly drawingCompareConfig = this.drawingCompareFacade.drawingCompareConfig;

  constructor(private drawingCompareFacade: DrawingCompareFacade) {}

  setDrawingCompareAlignmentMode(drawingCompareContextType: DrawingCompareContextType): void {
    this.drawingCompareFacade.setDrawingCompareAlignmentMode(drawingCompareContextType);
  }

  setDrawingCompareMode(value: boolean): void {
    this.drawingCompareFacade.setDrawingCompareMode(value);
  }

  setDrawingCompareConfig(drawingCompareConfig: DrawingCompareConfig): void {
    this.drawingCompareFacade.setDrawingCompareConfig(drawingCompareConfig);
  }
}
