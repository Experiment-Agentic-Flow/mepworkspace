import { Injectable } from '@angular/core';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { SplitWindowBroadcastActions } from './split-window-drawing-broadcast.actions';
import { SplitWindowActions } from './split-window-drawing.actions';
import { WindowDrawingPartialState } from './split-window-drawing.reducer';
import { windowDrawingQuery } from './split-window-drawing.selector';
import { UpdateTakeoffSagaRequest } from 'libs/hcui/takeoff/orchestrator/model/src/lib/models/update-takeoff-saga-request';

export const PRIMARY_APPLICATION_WINDOW_NAME = 'PrimaryApplicationWindow';

@Injectable({
  providedIn: 'root',
})
export class SplitWindowDrawingFacade {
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
  isWindowDrawingDetached$ = this.store.select(windowDrawingQuery.getIsWindowDrawingDetached);
  activeTakeoff$ = this.store.select(windowDrawingQuery.getActiveTakeoff);
  broadcastedSetIsWindowDrawingDisabled$: Observable<{
    isWindowDrawingDisabled: boolean;
  }>;
  broadcastedSetIsWindowDrawingLoaded$: Observable<{
    isWindowDrawingLoaded: boolean;
  }>;

  broadcastEndRunThroughCanvasManager$ = this.actions$.pipe(
    ofType(SplitWindowBroadcastActions.broadcastEndRunThroughCanvasManager)
  );

  constructor(
    private store: Store<WindowDrawingPartialState>,
    private actions$: Actions
  ) {
    this.linkLineItemAnnotationCompleted$ = this.actions$.pipe(
      ofType(SplitWindowActions.linkLineItemAnnotationCompleted)
    );

    this.linkLineItemAnnotationFailed$ = this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastLinkLineItemAnnotationFailed)
    );

    this.selectedLineItemToBeLinked$ = this.actions$.pipe(ofType(SplitWindowBroadcastActions.broadcastLinkAnnotation));

    this.deleteTakeoffFailed$ = this.actions$.pipe(ofType(SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed));

    this.finishTakeoffFromSplitTakeoff$ = this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastFinishTakeoffFromSplitTakeoff)
    );

    this.takeoffQuantityCleared$ = this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastCountCleared, SplitWindowBroadcastActions.broadcastLengthCleared)
    );

    this.deleteTakeoffCompleted$ = this.actions$.pipe(ofType(SplitWindowActions.deleteTakeoffCompleted));

    this.broadcastedSelectAnnotationByEstimateLineItemId$ = this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId)
    );

    this.broadcastedSetIsWindowDrawingDisabled$ = this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSetIsWindowDrawingDisabled)
    );

    this.broadcastedSetIsWindowDrawingLoaded$ = this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSetIsWindowDrawingLoaded)
    );
  }

  splitWindowDrawing() {
    this.store.dispatch(SplitWindowActions.splitWindowDrawing());
  }

  combineWindowDrawing() {
    this.store.dispatch(SplitWindowActions.combineWindowDrawing());
  }

  setIsWindowDrawingDetached() {
    this.store.dispatch(SplitWindowActions.setIsWindowDrawingDetached());
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    measurementId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
    drawingId: string;
  }) {
    this.store.dispatch(SplitWindowActions.linkLineItemAnnotation({ linkItem }));
  }

  startDeleteTakeoff(estimateLineItemIdList: string[], annotationGroupIdList: string[], estimateId: string) {
    this.store.dispatch(
      SplitWindowActions.startDeleteTakeoff({ estimateLineItemIdList, annotationGroupIdList, estimateId })
    );
  }

  updateLineItemsByChangingAnnotationGroups(
    batchToSend: {
      itemIds: string[];
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    }[],
    actionType: ActionType
  ) {
    this.store.dispatch(SplitWindowActions.updateLineItemsByChangingAnnotationGroups({ batchToSend, actionType }));
  }

  updateTakeoffWithSaga(updateTakeoffInformation: UpdateTakeoffSagaRequest, actionType: ActionType) {
    this.store.dispatch(SplitWindowActions.updateTakeoffWithSaga({ updateTakeoffInformation, actionType }));
  }

  commitTakeoff(annotationGroups: AnnotationGroup[] | null) {
    this.store.dispatch(SplitWindowActions.commitTakeoff({ annotationGroups }));
  }

  cancelTakeoff() {
    this.store.dispatch(SplitWindowActions.cancelTakeoff());
  }

  setCurrentAnnotationGroup(currentAnnotation: AnnotationGroup) {
    this.store.dispatch(SplitWindowActions.setCurrentAnnotationGroup({ currentAnnotation }));
  }

  cancelLinkAnnotation() {
    this.store.dispatch(SplitWindowActions.cancelLinkAnnotation());
  }

  toggleTakeoff(toggleTakeoff: boolean) {
    this.store.dispatch(SplitWindowActions.toggleTakeoffOnDrawingCompare({ toggleTakeoff }));
  }

  setIsWindowDrawingLoaded(isWindowDrawingLoaded: boolean) {
    this.store.dispatch(SplitWindowActions.setIsWindowDrawingLoaded({ isWindowDrawingLoaded }));
  }

  setIsWindowDrawingDisabled(isWindowDrawingDisabled: boolean) {
    this.store.dispatch(SplitWindowActions.setIsWindowDrawingDisabled({ isWindowDrawingDisabled }));
  }

  selectAnnotationByEstimateLineItemId(selectedLineItemId: string) {
    this.store.dispatch(
      SplitWindowActions.selectAnnotationByEstimateLineItemId({
        selectedLineItemId,
      })
    );
  }

  endRunThroughCanvasManager() {
    this.store.dispatch(SplitWindowActions.endRunThroughCanvasManager());
  }

  selectDrawing(drawingId: string) {
    this.store.dispatch(SplitWindowActions.selectDrawing({ drawingId }));
  }
}
