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

  activeContext$ = this.store.select(DrawingCompareSelectors.getActiveContext);
  activeContext = toSignal(this.activeContext$);

  drawingCompareMode$ = this.store.select(DrawingCompareSelectors.getDrawingCompareMode);
  drawingCompareMode = toSignal(this.drawingCompareMode$);

  drawingCompareConfig = this.store.selectSignal(DrawingCompareSelectors.getDrawingCompareConfig);
  realignDrawingOverlay = this.store.selectSignal(DrawingCompareSelectors.getRealignDrawingOverlay);
  showNewVersionToast = this.store.selectSignal(DrawingCompareSelectors.getShowNewVersionToast);
  manualAlignmentInProgress = this.store.selectSignal(DrawingCompareSelectors.getManualAlignmentInProgress);
  manualAlignmentInProgress$ = this.store.select(DrawingCompareSelectors.getManualAlignmentInProgress);

  constructor(private store: Store<DrawingComparePartialState>) {}

  closeContext() {
    this.store.dispatch(DrawingCompareActions.closeContext());
  }

  drawingCompareActivated(drawingCompareConfig: DrawingCompareConfig) {
    this.store.dispatch(DrawingCompareActions.drawingCompareActivated({ drawingCompareConfig }));
  }

  drawingCompareDeactivated() {
    this.store.dispatch(DrawingCompareActions.drawingCompareDeactivated());
  }

  manualAlignStep1() {
    this.store.dispatch(DrawingCompareActions.manualAlignStep1());
  }

  manualAlignStep2() {
    this.store.dispatch(DrawingCompareActions.manualAlignStep2());
  }

  startManualAlignment() {
    this.store.dispatch(DrawingCompareActions.startManualAlignment());
  }

  cancelManualAlignment() {
    this.store.dispatch(DrawingCompareActions.cancelManualAlignment());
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
