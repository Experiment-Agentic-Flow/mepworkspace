import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingComparePartialState } from './drawing-compare.reducer';
import * as DrawingCompareSelectors from './drawing-compare.selectors';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareFacade {
  showNewVersionOverlay$ = this.store.select(DrawingCompareSelectors.getShowNewVersionOverlay);

  drawingCompareMode = toSignal(this.store.select(DrawingCompareSelectors.getDrawingCompareMode));
  drawingCompareConfig = toSignal(this.store.select(DrawingCompareSelectors.getDrawingCompareConfig));
  realignDrawingOverlay = toSignal(this.store.select(DrawingCompareSelectors.getRealignDrawingOverlay));
  showNewVersionToast = toSignal(this.store.select(DrawingCompareSelectors.getShowNewVersionToast));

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

  setDrawingCompareConfig(drawingCompareConfig: DrawingCompareConfig) {
    this.store.dispatch(DrawingCompareActions.setDrawingCompareConfig({ drawingCompareConfig }));
  }

  setRealignDrawingOverlay(realignDrawingOverlay: DrawingOverlay) {
    this.store.dispatch(DrawingCompareActions.setRealignDrawingOverlay({ realignDrawingOverlay }));
  }
}
