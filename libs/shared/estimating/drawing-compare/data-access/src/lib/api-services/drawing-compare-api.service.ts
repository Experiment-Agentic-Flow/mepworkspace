import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import * as DrawingCompareActions from '../+state/drawing-compare.actions';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';
import * as DrawingCompareSelectors from '../+state/drawing-compare.selectors';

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

  showDrawingCompareSidePanel$ = this.store.select(DrawingCompareSelectors.getShowDrawingComparePanel);
  showNewVersionOverlay$ = this.drawingCompareFacade.showNewVersionOverlay$;
  showNewVersionToast$ = this.store.select(DrawingCompareSelectors.getShowNewVersionToast);

  constructor(
    private drawingCompareFacade: DrawingCompareFacade,
    private store: Store, private actions$: Actions
  ) {}

  drawingComparePanelCancelled(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.drawingComparePanelCancelled({ value }));
  }

  toggleDrawingCompareSidePanel(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleDrawingCompareSidePanel({ value }));
  }

  toggleNewVersionOverlay(value: boolean): void {
    this.drawingCompareFacade.toggleNewVersionOverlay(value);
  }

  toggleNewVersionToast(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleNewVersionToast({ value }));
  }
}
