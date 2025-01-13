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
  showNewVersionOverlay$ = this.store.select(DrawingCompareSelectors.getShowNewVersionOverlay);
  showNewVersionToast$ = this.store.select(DrawingCompareSelectors.getShowNewVersionToast);

  drawingCompareMode$ = this.store.select(DrawingCompareSelectors.getDrawingCompareMode);
  drawingCompareMode = toSignal(this.drawingCompareMode$);

  constructor(private store: Store<DrawingComparePartialState>) {}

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
