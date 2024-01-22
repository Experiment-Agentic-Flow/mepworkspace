import { Actions, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { PrimaryDrawingPartialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';
import { Store } from '@ngrx/store';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';
import { Observable } from 'rxjs';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export const PRIMARY_APPLICATION_WINDOW_NAME = 'PrimaryApplicationWindow';

@Injectable({
  providedIn: 'root',
})
export class SplitPrimaryDrawingFacade {
  linkLineItemAnnotationCompleted$: Observable<void>;
  linkLineItemAnnotationFailed$: Observable<void>;
  deleteTakeoffFailed$: Observable<{ annotationGroupId: string }>;
  deleteTakeoffCompleted$: Observable<void>;
  cancelTakeoffFromSplitTakeoff$: Observable<void>;

  broadcastedSelectAnnotationByEstimateLineItemId$: Observable<{
    payload: {
      selectedLineItemId: string;
    };
  }>;

  selectedLineItemToBeLinked$: Observable<{
    payload: {
      selectedLineItemId: string;
      itemDescription: string;
      lineItemType: AnnotationGroupType;
    };
  }>;

  isPrimaryDrawingDetached$ = this.store.select(primaryDrawingQuery.getIsPrimaryDrawingDetached);
  activeTakeoff$ = this.store.select(primaryDrawingQuery.getActiveTakeoff);

  constructor(private store: Store<PrimaryDrawingPartialState>, private actions$: Actions) {
    this.linkLineItemAnnotationCompleted$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted)
    );

    this.linkLineItemAnnotationFailed$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed)
    );

    this.selectedLineItemToBeLinked$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastShowSnackbarToLinkAnnotation)
    );

    this.deleteTakeoffFailed$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastDeleteTakeoffFailed)
    );

    this.cancelTakeoffFromSplitTakeoff$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastCancelTakeoffFromSplitTakeoff)
    );

    this.deleteTakeoffCompleted$ = this.actions$.pipe(ofType(SplitPrimaryDrawingActions.deleteTakeoffCompleted));

    this.broadcastedSelectAnnotationByEstimateLineItemId$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastSelectAnnotationByEstimateLineItemId)
    );
  }

  splitPrimaryDrawing() {
    this.store.dispatch(SplitPrimaryDrawingActions.splitPrimaryDrawing());
  }

  combinePrimaryDrawing() {
    this.store.dispatch(SplitPrimaryDrawingActions.combinePrimaryDrawing());
  }

  setIsPrimaryDrawingDetached() {
    this.store.dispatch(SplitPrimaryDrawingActions.setIsPrimaryDrawingDetached());
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
  }) {
    this.store.dispatch(SplitPrimaryDrawingActions.linkLineItemAnnotation({ linkItem }));
  }

  updateScale(drawingId: string, scaleMultiplier: number) {
    this.store.dispatch(SplitPrimaryDrawingActions.updateScale({ drawingId, scaleMultiplier }));
  }

  startDeleteTakeoff(estimateLineItemId: string, annotationGroupId: string, estimateId: string) {
    this.store.dispatch(
      SplitPrimaryDrawingActions.startDeleteTakeoff({ estimateLineItemId, annotationGroupId, estimateId })
    );
  }

  deleteLineItemsByAnnotations(
    itemIds: string[],
    annotationDetails: {
      annotationGroup: AnnotationGroup;
      countedCount: number;
      countedLength: number;
    }
  ) {
    this.store.dispatch(SplitPrimaryDrawingActions.deleteLineItemsByAnnotations({ itemIds, annotationDetails }));
  }

  updateLineItemByChangingAnnotationGroup(
    itemIds: string[],
    annotationDetails: {
      annotationGroup: AnnotationGroup;
      countedCount: number;
      countedLength: number;
    }
  ) {
    this.store.dispatch(
      SplitPrimaryDrawingActions.updateLineItemByChangingAnnotationGroup({ itemIds, annotationDetails })
    );
  }

  cancelTakeoff() {
    this.store.dispatch(SplitPrimaryDrawingActions.cancelTakeoff());
  }
}
