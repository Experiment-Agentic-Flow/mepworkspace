import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable()
export class SplitPrimaryDrawingOrchestrationEffects {
  constructor(private actions$: Actions) {}

  showDrawingSnackbarInSplitWindow$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.showDrawingSnackbarInSplitWindow),
      map((action) => {
        return SplitPrimaryDrawingActions.showSnackbarToLinkAnnotation({
          selectedLineItemId: action.selectedLineItemId,
          itemDescription: action.itemDescription,
          takeoffTool: action.takeoffTool,
        });
      })
    )
  );

  broadcastLinkLineItemAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation),
      map((action) => {
        return TakeoffOrchestratorActions.linkLineItemAnnotation({
          linkItem: action.payload.linkItem,
        });
      })
    )
  );

  broadcastLinkAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationBroadcastActions.broadcastLinkAnnotationSuccess),
      map((action) => {
        return SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted();
      })
    )
  );

  linkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.linkLineItemAnnotationFailed),
        map(() => {
          return SplitPrimaryDrawingActions.linkLineItemAnnotationFailed();
        })
      ),   
  );
}
