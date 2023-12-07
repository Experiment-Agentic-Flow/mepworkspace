import { Actions, ofType } from '@ngrx/effects';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Injectable } from '@angular/core';
import { PrimaryDrawingPartialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';
import { Store } from '@ngrx/store';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';

@Injectable({
  providedIn: 'root',
})
export class SplitPrimaryDrawingFacade {
  isPrimaryDrawingDetached$ = this.store.select(primaryDrawingQuery.getIsPrimaryDrawingDetached);
  selectedLineItemToBeLinked$ = this.actions$.pipe(
    ofType(SplitPrimaryDrawingBroadcastedActions.broadcastShowSnackbarToLinkAnnotation)
  );
  linkLineItemAnnotationCompleted$ = this.actions$.pipe(
    ofType(SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted)
  );
  linkLineItemAnnotationFailed$ = this.actions$.pipe(
    ofType(SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed)
  );

  constructor(private store: Store<PrimaryDrawingPartialState>, private actions$: Actions) {}

  splitPrimaryDrawing() {
    this.store.dispatch(SplitPrimaryDrawingActions.splitPrimaryDrawing());
  }

  combinePrimaryDrawing() {
    this.store.dispatch(SplitPrimaryDrawingActions.combinePrimaryDrawing());
  }

  setIsPrimaryDrawingDetached() {
    this.store.dispatch(SplitPrimaryDrawingActions.setIsPrimaryDrawingDetached());
  }

  showSnackbarForLinkAnnotation(selectedLineItemId: string, itemDescription: string, takeoffTool: CanvasCommand) {
    this.store.dispatch(
      SplitPrimaryDrawingActions.showSnackbarToLinkAnnotation({ selectedLineItemId, itemDescription, takeoffTool })
    );
  }

  linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
  }) {
    this.store.dispatch(SplitPrimaryDrawingActions.linkLineItemAnnotation({ linkItem }));
  }
}
