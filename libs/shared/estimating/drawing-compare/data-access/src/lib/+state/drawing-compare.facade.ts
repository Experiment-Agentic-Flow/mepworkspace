import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingComparePartialState } from './drawing-compare.reducer';
import * as DrawingCompareSelectors from './drawing-compare.selectors';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareFacade {
  showNewVersionOverlay$ = this.store.select(DrawingCompareSelectors.getShowNewVersionOverlay);

  drawingCompareMode$ = this.store.select(DrawingCompareSelectors.getDrawingCompareMode);
  drawingCompareMode = toSignal(this.drawingCompareMode$);

  drawingComparePanelVisible = this.store.selectSignal(DrawingCompareSelectors.getDrawingComparePanelVisible);
  activeOverlay = this.store.selectSignal(DrawingCompareSelectors.getActiveOverlay);
  drawingCompareConfig = this.store.selectSignal(DrawingCompareSelectors.getDrawingCompareConfig);
  realignDrawingOverlay = this.store.selectSignal(DrawingCompareSelectors.getRealignDrawingOverlay);
  showNewVersionToast = this.store.selectSignal(DrawingCompareSelectors.getShowNewVersionToast);
  manualAlignmentInProgress$ = this.store.select(DrawingCompareSelectors.getManualAlignmentInProgress);
  drawingCompareMatrix$ = this.store.select(DrawingCompareSelectors.getDrawingCompareMatrix);
  isAutoAlignComplete$ = this.store.select(DrawingCompareSelectors.getIsAutoAlignComplete);
  isDrawingAlignError$ = this.store.select(DrawingCompareSelectors.getIsDrawingAlignError);

  constructor(private store: Store<DrawingComparePartialState>) {}

  drawingCompareActivated(drawingCompareConfig: DrawingCompareConfig) {
    this.store.dispatch(DrawingCompareActions.drawingCompareActivated({ drawingCompareConfig }));
  }

  drawingCompareDeactivated() {
    this.store.dispatch(DrawingCompareActions.drawingCompareDeactivated());
  }

  startManualAlignment() {
    this.store.dispatch(DrawingCompareActions.startManualAlignment());
  }

  cancelManualAlignment() {
    this.store.dispatch(DrawingCompareActions.cancelManualAlignment());
  }

  completeManualAlignment(matrix: TransformMatrix) {
    this.store.dispatch(DrawingCompareActions.manualAlignComplete({ matrix }));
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

  showDrawingCompareSidePanel() {
    this.store.dispatch(DrawingCompareActions.setDrawingComparePanelVisible({ visible: true }));
  }

  hideDrawingCompareSidePanel() {
    this.store.dispatch(DrawingCompareActions.setDrawingComparePanelVisible({ visible: false }));
  }

  manuallyAlignDrawings(drawingPoints: Array<{ key: string; value: number }>) {
    this.store.dispatch(DrawingCompareActions.manuallyAlignDrawings({ drawingPoints }));
  }

  setActiveOverlay(overlay: DrawingOverlay): void {
    this.store.dispatch(DrawingCompareActions.setActiveOverlay({ overlay }));
  }

  automaticallyAlignDrawings(
    image1Url: string,
    image2Url: string,
    features: number,
    percent: number,
    baseMatrix: string = null,
    rotation: number = 0
  ) {
    this.store.dispatch(
      DrawingCompareActions.automaticallyAlignDrawings({
        image1Url,
        image2Url,
        features,
        percent,
        baseMatrix,
        rotation,
      })
    );
  }

  resetDrawingCompareMatrix() {
    this.store.dispatch(DrawingCompareActions.resetDrawingCompareMatrix());
  }
}
