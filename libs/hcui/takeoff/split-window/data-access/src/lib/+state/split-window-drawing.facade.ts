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
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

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
    annotationGroupId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
  }) {
    this.store.dispatch(SplitWindowActions.linkLineItemAnnotation({ linkItem }));
  }

  updateScale(drawingId: string, scaleMultiplier: number) {
    this.store.dispatch(SplitWindowActions.updateScale({ drawingId, scaleMultiplier }));
  }

  startDeleteTakeoff(estimateLineItemIdList: string[], annotationGroupIdList: string[], estimateId: string) {
    this.store.dispatch(
      SplitWindowActions.startDeleteTakeoff({ estimateLineItemIdList, annotationGroupIdList, estimateId })
    );
  }

  updateLineItemByChangingAnnotationGroup(
    itemIds: string[],
    annotationDetails: {
      annotationGroup: AnnotationGroup;
      countedCount: number;
      countedLength: number;
    },
    actionType: ActionType
  ) {
    this.store.dispatch(
      SplitWindowActions.updateLineItemByChangingAnnotationGroup({ itemIds, annotationDetails, actionType })
    );
  }

  commitTakeoff() {
    this.store.dispatch(SplitWindowActions.commitTakeoff());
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

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(SplitWindowActions.saveAnnotationGroups(annotationGroups));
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

  updateTakeoffByScaleChange(estimateId: string, scale: Scale, drawingId: string, scaleMultiplier: number) {
    this.store.dispatch(
      SplitWindowActions.updateTakeoffByScaleChange({ estimateId, scale, drawingId, scaleMultiplier })
    );
  }
}
