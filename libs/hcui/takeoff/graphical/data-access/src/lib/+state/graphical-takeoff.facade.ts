import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

import { Store } from '@ngrx/store';
import { Observable, map } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffPartialState } from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffFacade {
  constructor(
    private store: Store<GraphicalTakeoffPartialState>,
    private actions$: Actions
  ) {}

  saveAnnotationsSuccess$: Observable<boolean> = this.store.select(GraphicalTakeoffSelectors.getSaveAnnotationsSuccess);
  saveAnnotationsFailure$: Observable<boolean> = this.store.select(GraphicalTakeoffSelectors.getSaveAnnotationsFailure);
  updateTakeoffSuccess$: Observable<boolean> = this.actions$.pipe(ofType(GraphicalTakeoffActions.updateTakeoffSuccess));
  updateTakeoffByScaleChangeSuccess$: Observable<{ drawingId: string; newScale: Scale }> = this.actions$.pipe(
    ofType(GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess),
    map((action) => <{ drawingId: string; newScale: Scale }>{ drawingId: action.drawingId, newScale: action.newScale })
  );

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

  updateLineItemByChangingAnnotationGroup(itemIds: string[], annotationDetails: any) {
    this.store.dispatch(
      GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
        itemIds: itemIds,
        annotationDetails: annotationDetails,
      })
    );
  }

  deleteLineItemsByAnnotationGroup(itemIds: string[], fittingId: string) {
    this.store.dispatch(
      GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: itemIds, fittingId: fittingId })
    );
  }

  initializeStateForCreateLineItemsAnnotation() {
    this.store.dispatch(GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation());
  }

  updateTakeoff(updateTakeoffInformation: UpdateTakeoffSagaRequest, actionType: ActionType) {
    this.store.dispatch(GraphicalTakeoffActions.updateTakeoff({ updateTakeoffInformation, actionType }));
  }
}
