import { Injectable } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as SplitWindowDrawingBroadcastedActions from './split-window-drawing-broadcast.actions';
import * as SplitWindowDrawingActions from './split-window-drawing.actions';
import { WindowDrawingPartialState } from './split-window-drawing.reducer';
import { windowDrawingQuery } from './split-window-drawing.selector';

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

  constructor(private store: Store<WindowDrawingPartialState>, private actions$: Actions) {
    this.linkLineItemAnnotationCompleted$ = this.actions$.pipe(
      ofType(SplitWindowDrawingActions.linkLineItemAnnotationCompleted)
    );

    this.linkLineItemAnnotationFailed$ = this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed)
    );

    this.selectedLineItemToBeLinked$ = this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastedActions.broadcastLinkAnnotation)
    );

    this.deleteTakeoffFailed$ = this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastedActions.broadcastDeleteTakeoffFailed)
    );

    this.finishTakeoffFromSplitTakeoff$ = this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastedActions.broadcastFinishTakeoffFromSplitTakeoff)
    );

    this.takeoffQuantityCleared$ = this.actions$.pipe(
      ofType(
        SplitWindowDrawingBroadcastedActions.broadcastCountCleared,
        SplitWindowDrawingBroadcastedActions.broadcastLengthCleared
      )
    );

    this.deleteTakeoffCompleted$ = this.actions$.pipe(ofType(SplitWindowDrawingActions.deleteTakeoffCompleted));

    this.broadcastedSelectAnnotationByEstimateLineItemId$ = this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastedActions.broadcastSelectAnnotationByEstimateLineItemId)
    );

    this.broadcastedSetIsWindowDrawingDisabled$ = this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastedActions.broadcastSetIsWindowDrawingDisabled)
    );

    this.broadcastedSetIsWindowDrawingLoaded$ = this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastedActions.broadcastSetIsWindowDrawingLoaded)
    );
  }

  splitWindowDrawing() {
    this.store.dispatch(SplitWindowDrawingActions.splitWindowDrawing());
  }

  combineWindowDrawing() {
    this.store.dispatch(SplitWindowDrawingActions.combineWindowDrawing());
  }

  setIsWindowDrawingDetached() {
    this.store.dispatch(SplitWindowDrawingActions.setIsWindowDrawingDetached());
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
    this.store.dispatch(SplitWindowDrawingActions.linkLineItemAnnotation({ linkItem }));
  }

  updateScale(drawingId: string, scaleMultiplier: number) {
    this.store.dispatch(SplitWindowDrawingActions.updateScale({ drawingId, scaleMultiplier }));
  }

  startDeleteTakeoff(estimateLineItemId: string, annotationGroupId: string, estimateId: string) {
    this.store.dispatch(
      SplitWindowDrawingActions.startDeleteTakeoff({ estimateLineItemId, annotationGroupId, estimateId })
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
      SplitWindowDrawingActions.updateLineItemByChangingAnnotationGroup({ itemIds, annotationDetails })
    );
  }

  commitTakeoff() {
    this.store.dispatch(SplitWindowDrawingActions.commitTakeoff());
  }

  cancelTakeoff() {
    this.store.dispatch(SplitWindowDrawingActions.cancelTakeoff());
  }

  setCurrentAnnotationGroup(currentAnnotation: AnnotationGroup) {
    this.store.dispatch(SplitWindowDrawingActions.setCurrentAnnotationGroup({ currentAnnotation }));
  }

  cancelLinkAnnotation() {
    this.store.dispatch(SplitWindowDrawingActions.cancelLinkAnnotation());
  }

  toggleTakeoff(toggleTakeoff: boolean) {
    this.store.dispatch(SplitWindowDrawingActions.toggleTakeoffOnDrawingCompare({ toggleTakeoff }));
  }

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(SplitWindowDrawingActions.saveAnnotationGroups(annotationGroups));
  }

  setIsWindowDrawingLoaded(isWindowDrawingLoaded: boolean) {
    this.store.dispatch(SplitWindowDrawingActions.setIsWindowDrawingLoaded({ isWindowDrawingLoaded }));
  }

  setIsWindowDrawingDisabled(isWindowDrawingDisabled: boolean) {
    this.store.dispatch(SplitWindowDrawingActions.setIsWindowDrawingDisabled({ isWindowDrawingDisabled }));
  }

  selectAnnotationByEstimateLineItemId(selectedLineItemId: string) {
    this.store.dispatch(
      SplitWindowDrawingActions.selectAnnotationByEstimateLineItemId({
        selectedLineItemId,
      })
    );
  }
}
