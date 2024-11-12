import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingComparePartialState } from './drawing-compare.reducer';
import * as DrawingCompareSelectors from './drawing-compare.selectors';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareFacade {
  showDrawingCompareSidePanel$ = this.store.select(DrawingCompareSelectors.getShowDrawingComparePanel);
  showNewVersionOverlay$ = this.store.select(DrawingCompareSelectors.getShowNewVersionOverlay);
  showNewVersionToast$ = this.store.select(DrawingCompareSelectors.getShowNewVersionToast);

  drawingCompareMode = toSignal(this.store.select(DrawingCompareSelectors.getDrawingCompareMode));

  constructor(private store: Store<DrawingComparePartialState>) {}

  toggleDrawingCompareSidePanel(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleDrawingCompareSidePanel({ value }));
  }

  toggleNewVersionOverlay(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleNewVersionOverlay({ value }));
  }

  toggleNewVersionToast(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleNewVersionToast({ value }));
  }

  setDrawingCompareMode(isActive: boolean) {
    this.store.dispatch(DrawingCompareActions.setDrawingCompareMode({ isActive }));
  }
}
