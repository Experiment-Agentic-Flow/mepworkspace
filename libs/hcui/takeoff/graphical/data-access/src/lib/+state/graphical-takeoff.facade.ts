import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffPartialState } from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';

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
  updateTakeoffSuccess$: Observable<string[]> = this.actions$.pipe(
    ofType(GraphicalTakeoffActions.updateTakeoffSuccess),
    map(action => action.annotationGroupSaveObjects.map(saveObj => saveObj.annotationGroup.id))
  );
  
  updateTakeoffByScaleChangeSuccess$: Observable<boolean> = this.actions$.pipe(
    ofType(GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess)
  );

  updateLineItemsAnnotationGroups(
    updateLineItemsBatch: {
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    }[]
  ) {
    this.store.dispatch(
      GraphicalTakeoffActions.updateLineItemsAnnotationGroups({
        updateLineItemsBatch: updateLineItemsBatch,
      })
    );
  }

  updateLineItemsByChangingAnnotationGroups(
    batchToSend: {
      itemIds: string[];
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    }[]
  ) {
    this.store.dispatch(
      GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups({
        updateLineItemsBatch: batchToSend,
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
    debugger
    this.store.dispatch(GraphicalTakeoffActions.updateTakeoff({ updateTakeoffInformation, actionType }));
  }
}
