import { Actions, ofType } from '@ngrx/effects';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Injectable } from '@angular/core';
import { PrimaryDrawingPartialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';
import { Store } from '@ngrx/store';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';
import { Observable } from 'rxjs';

export const PRIMARY_APPLICATION_WINDOW_NAME = 'PrimaryApplicationWindow';

@Injectable({
  providedIn: 'root',
})
export class SplitPrimaryDrawingFacade {
  linkLineItemAnnotationCompleted$: Observable<void>;
  linkLineItemAnnotationFailed$: Observable<void>;
  deleteAnnotationFailed$: Observable<void>;
  deleteAnnotationSuccess$: Observable<void>;

  selectedLineItemToBeLinked$: Observable<{
    payload: {
      selectedLineItemId: string;
      itemDescription: string;
      takeoffTool: CanvasCommand;
    };
  }>;
  isTakeoffStarted$: Observable<{
    payload: {
      takeoffTool: CanvasCommand;
      estimateLineItemId: string;
    };
  }>;

  isPrimaryDrawingDetached$ = this.store.select(primaryDrawingQuery.getIsPrimaryDrawingDetached);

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

    this.isTakeoffStarted$ = this.actions$.pipe(ofType(SplitPrimaryDrawingBroadcastedActions.broadcastSetTakeoffTool));

    this.deleteAnnotationFailed$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastDeleteAnnotationFailed)
    );

    this.deleteAnnotationSuccess$ = this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastedActions.broadcastDeleteAnnotationSuccess)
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


  updateScale(
    drawingId: string,
    scaleMultiplier: number
) {
    this.store.dispatch(SplitPrimaryDrawingActions.updateScale({drawingId, scaleMultiplier}));
  }

  startDeleteTakeoff(
    estimateLineItemId: string,
    annotationGroupId: string,
    estimateId : string
) {
    this.store.dispatch(SplitPrimaryDrawingActions.startDeleteTakeoff({estimateLineItemId, annotationGroupId,estimateId }));
  }
}
