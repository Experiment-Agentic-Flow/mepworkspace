import { Injectable } from '@angular/core';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';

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
  showNewVersionOverlay$ = this.drawingCompareFacade.showNewVersionOverlay$; //TODO: Remove since it does not need to be public HON-29716

  drawingCompareMode = this.drawingCompareFacade.drawingCompareMode;
  drawingCompareMode$ = this.drawingCompareFacade.drawingCompareMode$;

  constructor(private drawingCompareFacade: DrawingCompareFacade) {}

  toggleNewVersionOverlay(value: boolean): void {
    this.drawingCompareFacade.toggleNewVersionOverlay(value);
  }

  setDrawingCompareMode(value: boolean): void {
    this.drawingCompareFacade.setDrawingCompareMode(value);
  }
}
