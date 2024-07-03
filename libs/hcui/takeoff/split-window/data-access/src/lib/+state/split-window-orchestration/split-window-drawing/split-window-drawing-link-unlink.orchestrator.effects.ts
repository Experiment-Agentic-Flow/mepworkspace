import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { AnnotationEvents, AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';

@Injectable()
export class SplitWindowDrawingLinkUnlinkOrchestratorEffects {
  constructor(private actions$: Actions) {}

  //the broadcasted action of syncLinkedAnnotationGroup from annotations command actions is mapped with an event action
  //that will be intercepted in window drawing and mapped with linkLineItemAnnotationCompleted from SplitPrimaryActions
  annotationGroupLinked$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationEvents.annotationGroupLinked),
      map(() => {
        return SplitWindowActions.linkLineItemAnnotationCompleted();
      })
    )
  );

  unlinkLineItemAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUnlinkLineItemAnnotationSuccess),
      map((action) => {
        return AnnotationCommands.syncUnlinkedAnnotationGroup([{ takeoffId: action.estimateLineItemId }]);
      })
    )
  );

  broadcastLinkLineItemAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastLinkLineItemAnnotationSuccess),
      map((action) => {
        return AnnotationCommands.syncLinkedAnnotationGroup(
          action.estimateLineItemId,
          action.annotationGroupId,
          action.itemDescription
        );
      })
    )
  );
}
