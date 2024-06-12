import { Injectable } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import { PrimaryDrawingPartialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';

export const PRIMARY_APPLICATION_WINDOW_NAME = 'PrimaryApplicationWindow';

@Injectable({
  providedIn: 'root',
})
export class SplitPrimaryDrawingFacade {
  linkLineItemAnnotationCompleted$: Observable<void>;
  linkLineItemAnnotationFailed$: Observable<void>;
  deleteTakeoffFailed$: Observable<{ annotationGroupId: string }>;
  deleteTakeoffCompleted$: Observable<void>;
  finishTakeoffFromSplitTakeoff$: Observable<void>;
  broadcastedSelectAnnotationByEstimateLineItemId$: Observable<{
    payload: {
      selectedLineItemId: string;
    };
  }>;
  takeoffQuantityCleared$: Observable<void>;
  selectedLineItemToBeLinked$: Observable<{
    payload: {
      selectedLineItemId: string;
      itemDescription: string;
      lineItemType: AnnotationGroupType;
    };
  }>;
  isPrimaryDrawingDetached$ = this.store.select(primaryDrawingQuery.getIsPrimaryDrawingDetached);
  activeTakeoff$ = this.store.select(primaryDrawingQuery.getActiveTakeoff);
  broadcastedSetIsPrimaryDrawingDisabled$: Observable<{
    isPrimaryDrawingDisabled: boolean;
  }>;
  broadcastedSetIsPrimaryDrawingLoaded$: Observable<{
    isPrimaryDrawingLoaded: boolean;
  }>;

  constructor(private store: Store<PrimaryDrawingPartialState>, private actions$: Actions) {
    this.linkLineItemAnnotationCompleted$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted)
    );

    this.linkLineItemAnnotationFailed$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed)
    );

    this.selectedLineItemToBeLinked$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastLinkAnnotation)
    );

    this.deleteTakeoffFailed$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastDeleteTakeoffFailed)
    );

    this.finishTakeoffFromSplitTakeoff$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastFinishTakeoffFromSplitTakeoff)
    );

    this.takeoffQuantityCleared$ = this.actions$.pipe(
      ofType(
        SplitPrimaryDrawingBroadcastedActions.broadcastCountCleared,
        SplitPrimaryDrawingBroadcastedActions.broadcastLengthCleared
      )
    );

    this.deleteTakeoffCompleted$ = this.actions$.pipe(ofType(SplitPrimaryDrawingActions.deleteTakeoffCompleted));

    this.broadcastedSelectAnnotationByEstimateLineItemId$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastSelectAnnotationByEstimateLineItemId)
    );

    this.broadcastedSetIsPrimaryDrawingDisabled$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastSetIsPrimaryDrawingDisabled)
    );

    this.broadcastedSetIsPrimaryDrawingLoaded$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastSetIsPrimaryDrawingLoaded)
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

  commitTakeoff() {
    this.store.dispatch(SplitPrimaryDrawingActions.commitTakeoff());
  }

  cancelTakeoff() {
    this.store.dispatch(SplitPrimaryDrawingActions.cancelTakeoff());
  }

  setCurrentAnnotationGroup(currentAnnotation: AnnotationGroup) {
    this.store.dispatch(SplitPrimaryDrawingActions.setCurrentAnnotationGroup({ currentAnnotation }));
  }

  cancelLinkAnnotation() {
    this.store.dispatch(SplitPrimaryDrawingActions.cancelLinkAnnotation());
  }

  toggleTakeoff(toggleTakeoff: boolean) {
    this.store.dispatch(SplitPrimaryDrawingActions.toggleTakeoffOnDrawingCompare({ toggleTakeoff }));
  }

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(SplitPrimaryDrawingActions.saveAnnotationGroups(annotationGroups));
  }

  setIsPrimaryDrawingLoaded(isPrimaryDrawingLoaded: boolean) {
    this.store.dispatch(SplitPrimaryDrawingActions.setIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded }));
  }

  setIsPrimaryDrawingDisabled(isPrimaryDrawingDisabled: boolean) {
    this.store.dispatch(SplitPrimaryDrawingActions.setIsPrimaryDrawingDisabled({ isPrimaryDrawingDisabled }));
  }

  selectAnnotationByEstimateLineItemId(selectedLineItemId: string) {
    this.store.dispatch(
      SplitPrimaryDrawingActions.selectAnnotationByEstimateLineItemId({
        selectedLineItemId,
      })
    );
  }
}
