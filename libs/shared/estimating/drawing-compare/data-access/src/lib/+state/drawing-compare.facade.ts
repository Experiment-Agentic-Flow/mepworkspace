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

  drawingCompareMode$ = this.store.select(DrawingCompareSelectors.getDrawingCompareMode);
  drawingCompareMode = toSignal(this.drawingCompareMode$);

  drawingCompareManualAlignNext$ = this.store.select(DrawingCompareSelectors.getManualAlignNext);
  drawingCompareManualAlignNext = toSignal(this.drawingCompareManualAlignNext$);

  drawingCompareConfig = this.store.selectSignal(DrawingCompareSelectors.getDrawingCompareConfig);
  realignDrawingOverlay = this.store.selectSignal(DrawingCompareSelectors.getRealignDrawingOverlay);
  showNewVersionToast = this.store.selectSignal(DrawingCompareSelectors.getShowNewVersionToast);

  constructor(private store: Store<DrawingComparePartialState>) {}

  drawingCompareActivated(drawingCompareConfig: DrawingCompareConfig) {
    this.store.dispatch(DrawingCompareActions.drawingCompareActivated({ drawingCompareConfig }));
  }

  drawingCompareDeactivated() {
    this.store.dispatch(DrawingCompareActions.drawingCompareDeactivated());
  }

  manualAlignNext() {
    this.store.dispatch(DrawingCompareActions.manualAlignNext());
  }

  manualAlignNextComplete() {
    this.store.dispatch(DrawingCompareActions.manualAlignNextComplete());
  }

  realignDrawingActivated(realignDrawingOverlay: DrawingOverlay) {
    this.store.dispatch(DrawingCompareActions.realignDrawingActivated({ realignDrawingOverlay }));
  }

  realignDrawingDeactivated() {
    this.store.dispatch(DrawingCompareActions.realignDrawingDeactivated());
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
