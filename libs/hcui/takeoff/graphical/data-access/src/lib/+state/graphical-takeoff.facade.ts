import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffPartialState } from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffFacade {
  constructor(private store: Store<GraphicalTakeoffPartialState>) {}

  saveAnnotationsSuccess$: Observable<boolean> = this.store.select(GraphicalTakeoffSelectors.getSaveAnnotationsSuccess);
  saveAnnotationsFailure$: Observable<boolean> = this.store.select(GraphicalTakeoffSelectors.getSaveAnnotationsFailure);
  updateScaleSuccess$: Observable<boolean> = this.store.select(GraphicalTakeoffSelectors.getUpdateScaleSuccess);

  updateScale(drawingId: string, scaleMultiplierRatio: number) {
    this.store.dispatch(
      GraphicalTakeoffActions.updateScale({ drawingId: drawingId, scaleMultiplierRatio: scaleMultiplierRatio })
    );
  }

  updateAnnotationGroup(annotationGroup: AnnotationGroup, quantity: number) {
    this.store.dispatch(
      GraphicalTakeoffActions.updateAnnotationGroup({ annotationGroup: annotationGroup, quantity: quantity })
    );
  }

  updateLineItemAnnotationGroup(annotationGroup: AnnotationGroup, count: number, length: number) {
    this.store.dispatch(
      GraphicalTakeoffActions.updateLineItemAnnotationGroup({
        annotationGroup: annotationGroup,
        count: count,
        length: length,
      })
    );
  }

  deleteTakeoff(estimateLineItemId: string, itemDescription: string) {
    this.store.dispatch(
      GraphicalTakeoffActions.deleteTakeoff({
        estimateLineItemId: estimateLineItemId,
        itemDescription: itemDescription,
      })
    );
  }

  deleteLineItemsByAnnotationGroup(itemIds: string[], fittingId: string) {
    this.store.dispatch(
      GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: itemIds, fittingId: fittingId })
    );
  }

  deleteLineItemsByAnnotations(itemIds: string[], annotationDetails: any) {
    this.store.dispatch(
      GraphicalTakeoffActions.deleteLineItemsByAnnotations({ itemIds: itemIds, annotationDetails: annotationDetails })
    );
  }

  initializeStateForCreateLineItemsAnnotation() {
    this.store.dispatch(GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation());
  }

  showDrawingSnackbarInPrimaryDrawingWindow(
    selectedLineItemId: string,
    itemDescription: string,
    takeoffTool: CanvasCommand
  ) {
    this.store.dispatch(
      GraphicalTakeoffActions.showDrawingSnackbarInPrimaryDrawingWindow({
        selectedLineItemId,
        itemDescription,
        takeoffTool,
      })
    );
  }

  startDrawingTakeoffInSplitWindow(takeoffTool: CanvasCommand, estimateLineItemId: string) {
    this.store.dispatch(GraphicalTakeoffActions.startDrawingTakeoffInSplitWindow({ takeoffTool, estimateLineItemId }));
  }
}
