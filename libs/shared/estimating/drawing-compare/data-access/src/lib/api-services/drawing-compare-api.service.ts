import { computed, Injectable } from '@angular/core';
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
  activeContext = this.drawingCompareFacade.activeContext;
  drawingCompareMode = this.drawingCompareFacade.drawingCompareMode;
  drawingCompareMode$ = this.drawingCompareFacade.drawingCompareMode$;

  readonly isAlignmentInProgress = computed(() => Boolean(this.drawingCompareFacade.drawingCompareConfig()));

  constructor(private drawingCompareFacade: DrawingCompareFacade) {}

  closeContext(): void {
    this.drawingCompareFacade.closeContext();
  }

  manualAlignStep1(): void {
    this.drawingCompareFacade.manualAlignStep1();
  }

  manualAlignStep2(): void {
    this.drawingCompareFacade.manualAlignStep2();
  }

  setDrawingCompareMode(value: boolean): void {
    this.drawingCompareFacade.setDrawingCompareMode(value);
  }
}
